import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia",
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get("stripe-signature")!

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err) {
      console.error("Webhook signature verification failed:", err)
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    // Handle the event
    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object as Stripe.Checkout.Session
        await handleCheckoutSessionCompleted(session)
        break
      case "customer.subscription.updated":
        const subscription = event.data.object as Stripe.Subscription
        await handleSubscriptionUpdated(subscription)
        break
      case "customer.subscription.deleted":
        const deletedSubscription = event.data.object as Stripe.Subscription
        await handleSubscriptionDeleted(deletedSubscription)
        break
      case "invoice.payment_succeeded":
        const invoice = event.data.object as Stripe.Invoice
        await handleInvoicePaymentSucceeded(invoice)
        break
      case "invoice.payment_failed":
        const failedInvoice = event.data.object as Stripe.Invoice
        await handleInvoicePaymentFailed(failedInvoice)
        break
      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 })
  }
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId
  const planType = session.metadata?.planType

  if (!userId || !planType) {
    console.error("Missing metadata in checkout session")
    return
  }

  const user = await db.user.findUnique({
    where: { id: userId }
  })

  if (!user) {
    console.error("User not found for checkout session")
    return
  }

  if (planType === "lifetime") {
    // Update user to lifetime tier
    await db.user.update({
      where: { id: userId },
      data: { subscriptionTier: "LIFETIME" }
    })

    // Create lifetime subscription record
    await db.subscription.create({
      data: {
        userId,
        type: "LIFETIME",
        status: "ACTIVE",
        stripeSubscriptionId: session.subscription as string,
      }
    })
  } else if (planType === "monthly") {
    // For monthly, the subscription will be handled by subscription events
    // Just update the user tier for now
    await db.user.update({
      where: { id: userId },
      data: { subscriptionTier: "MONTHLY" }
    })
  }
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const customer = await stripe.customers.retrieve(subscription.customer as string)
  const userId = customer.metadata?.userId

  if (!userId) {
    console.error("Missing userId in customer metadata")
    return
  }

  const user = await db.user.findUnique({
    where: { id: userId }
  })

  if (!user) {
    console.error("User not found for subscription")
    return
  }

  // Update subscription record
  await db.subscription.upsert({
    where: {
      userId_type: {
        userId,
        type: "MONTHLY"
      }
    },
    update: {
      status: subscription.status === "active" ? "ACTIVE" : "CANCELLED",
      stripeSubscriptionId: subscription.id,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    },
    create: {
      userId,
      type: "MONTHLY",
      status: subscription.status === "active" ? "ACTIVE" : "CANCELLED",
      stripeSubscriptionId: subscription.id,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    }
  })

  // Update user tier based on subscription status
  if (subscription.status === "active") {
    await db.user.update({
      where: { id: userId },
      data: { subscriptionTier: "MONTHLY" }
    })
  } else {
    await db.user.update({
      where: { id: userId },
      data: { subscriptionTier: "FREE" }
    })
  }
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customer = await stripe.customers.retrieve(subscription.customer as string)
  const userId = customer.metadata?.userId

  if (!userId) {
    console.error("Missing userId in customer metadata")
    return
  }

  // Update subscription record
  await db.subscription.updateMany({
    where: {
      userId,
      stripeSubscriptionId: subscription.id
    },
    data: {
      status: "CANCELLED"
    }
  })

  // Revert user to free tier
  await db.user.update({
    where: { id: userId },
    data: { subscriptionTier: "FREE" }
  })
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  // Handle successful invoice payments (for recurring subscriptions)
  console.log("Invoice payment succeeded:", invoice.id)
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  // Handle failed invoice payments
  console.log("Invoice payment failed:", invoice.id)
  
  if (invoice.subscription) {
    const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string)
    const customer = await stripe.customers.retrieve(subscription.customer as string)
    const userId = customer.metadata?.userId

    if (userId) {
      // Mark subscription as cancelled due to payment failure
      await db.subscription.updateMany({
        where: {
          userId,
          stripeSubscriptionId: subscription.id
        },
        data: {
          status: "CANCELLED"
        }
      })

      // Revert user to free tier
      await db.user.update({
        where: { id: userId },
        data: { subscriptionTier: "FREE" }
      })
    }
  }
}