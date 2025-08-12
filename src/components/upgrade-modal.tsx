"use client"

import { useSession } from "next-auth/react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CreditCard, Crown, Star, Zap } from "lucide-react"
import { toast } from "sonner"

interface PricingCardProps {
  title: string
  price: string
  description: string
  features: string[]
  popular?: boolean
  planType: "monthly" | "lifetime"
  currentPlan?: boolean
  onUpgrade: (planType: "monthly" | "lifetime") => void
  isLoading?: boolean
}

function PricingCard({ 
  title, 
  price, 
  description, 
  features, 
  popular, 
  planType, 
  currentPlan, 
  onUpgrade, 
  isLoading 
}: PricingCardProps) {
  return (
    <Card className={`relative ${popular ? "border-2 border-blue-500" : ""}`}>
      {popular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium">
            Popular
          </span>
        </div>
      )}
      <CardHeader className="text-center">
        <CardTitle className="text-2xl flex items-center justify-center">
          {title}
          {planType === "lifetime" && <Crown className="h-6 w-6 text-yellow-500 ml-2" />}
        </CardTitle>
        <CardDescription className="text-3xl font-bold">
          {price}
        </CardDescription>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center">
              <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
              {feature}
            </li>
          ))}
        </ul>
        <Button
          className={`w-full ${currentPlan ? "bg-gray-500" : popular ? "bg-blue-500 hover:bg-blue-600" : ""}`}
          disabled={currentPlan || isLoading}
          onClick={() => onUpgrade(planType)}
        >
          {currentPlan ? (
            "Current Plan"
          ) : isLoading ? (
            "Processing..."
          ) : (
            <>
              <CreditCard className="h-4 w-4 mr-2" />
              Upgrade Now
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}

export default function UpgradeModal({ onClose }: { onClose: () => void }) {
  const { data: session } = useSession()
  const [isLoading, setIsLoading] = useState(false)

  const handleUpgrade = async (planType: "monthly" | "lifetime") => {
    setIsLoading(true)
    
    try {
      const response = await fetch("/api/checkout/create-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ planType })
      })

      if (response.ok) {
        const { url } = await response.json()
        if (url) {
          window.location.href = url
        } else {
          toast.error("Failed to create checkout session")
        }
      } else {
        const error = await response.json()
        toast.error(error.error || "Failed to upgrade")
      }
    } catch (error) {
      toast.error("Failed to upgrade")
    } finally {
      setIsLoading(false)
    }
  }

  const currentPlan = session?.user?.subscriptionTier || "FREE"

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Upgrade Your Plan</h2>
              <p className="text-gray-600 mt-2">
                Current plan: <Badge variant="outline">{currentPlan}</Badge>
              </p>
            </div>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Monthly Plan */}
            <PricingCard
              title="Monthly"
              price="€1 <span className='text-lg font-normal'>first month</span><br>Then €9.99/month"
              description="Billed monthly"
              features={[
                "Unlimited charts",
                "Priority support",
                "Advanced features",
                "CSV import/export",
                "Cancel anytime"
              ]}
              popular
              planType="monthly"
              currentPlan={currentPlan === "MONTHLY"}
              onUpgrade={handleUpgrade}
              isLoading={isLoading}
            />

            {/* Lifetime Plan */}
            <PricingCard
              title="Lifetime"
              price="€99.99"
              description="One-time payment"
              features={[
                "Everything in Monthly",
                "Lifetime access",
                "Super support",
                "All future features",
                "Never pay again"
              ]}
              planType="lifetime"
              currentPlan={currentPlan === "LIFETIME"}
              onUpgrade={handleUpgrade}
              isLoading={isLoading}
            />
          </div>

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center mb-2">
              <Zap className="h-5 w-5 text-blue-600 mr-2" />
              <h3 className="font-semibold text-blue-900">Why Upgrade?</h3>
            </div>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Create unlimited charts to track all aspects of your life</li>
              <li>• Get priority support when you need help</li>
              <li>• Access advanced features and future updates</li>
              <li>• Support the development of HappyStats</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}