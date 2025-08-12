import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia",
})

const prices = {
  monthly: {
    price: process.env.STRIPE_MONTHLY_PRICE_ID!,
    first_month_price: process.env.STRIPE_FIRST_MONTH_PRICE_ID!,
  },
  lifetime: {
    price: process.env.STRIPE_LIFETIME_PRICE_ID!,
  },
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { planType } = await request.json()

    if (!planType || !["monthly", "lifetime"].includes(planType)) {
      return NextResponse.json({ error: "Invalid plan type" }, { status: 400 })
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Create or update Stripe customer
    let stripeCustomer
    if (user.stripeCustomerId) {
      stripeCustomer = await stripe.customers.retrieve(user.stripeCustomerId)
    } else {
      stripeCustomer = await stripe.customers.create({
        email: user.email!,
        name: user.name || user.email!,
        metadata: {
          userId: user.id,
        },
      })
      
      await db.user.update({
        where: { id: user.id },
        data: { stripeCustomerId: stripeCustomer.id }
      })
    }

    let checkoutSession

    if (planType === "monthly") {
      // For monthly subscription, check if user has active subscription
      const existingSubscription = await db.subscription.findFirst({
        where: {
          userId: user.id,
          type: "MONTHLY",
          status: "ACTIVE"
        }
      })

      if (existingSubscription) {
        return NextResponse.json({ error: "You already have an active monthly subscription" }, { status: 400 })
      }

      // Use first month price for new monthly subscriptions
      checkoutSession = await stripe.checkout.sessions.create({
        customer: stripeCustomer.id,
        payment_method_types: ["card"],
        line_items: [
          {
            price: prices.monthly.first_month_price,
            quantity: 1,
          },
        ],
        mode: "subscription",
        success_url: `${process.env.NEXTAUTH_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.NEXTAUTH_URL}/dashboard`,
        metadata: {
          userId: user.id,
          planType: "monthly",
        },
      })
    } else if (planType === "lifetime") {
      // For lifetime, create a one-time payment
      checkoutSession = await stripe.checkout.sessions.create({
        customer: stripeCustomer.id,
        payment_method_types: ["card"],
        line_items: [
          {
            price: prices.lifetime.price,
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${process.env.NEXTAUTH_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.NEXTAUTH_URL}/dashboard`,
        metadata: {
          userId: user.id,
          planType: "lifetime",
        },
      })
    }

    return NextResponse.json({ sessionId: checkoutSession.id, url: checkoutSession.url })
  } catch (error) {
    console.error("Error creating checkout session:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}