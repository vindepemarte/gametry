import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, BarChart3, TrendingUp, Users, Zap } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-blue-600 mr-2" />
              <h1 className="text-2xl font-bold text-gray-900">HappyStats</h1>
            </div>
            <nav className="flex space-x-8">
              <Link href="/auth/signin" className="text-gray-600 hover:text-gray-900">
                Sign In
              </Link>
              <Link href="/auth/signup">
                <Button>Get Started</Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Track Your Data,
            <span className="text-blue-600"> Visualize Your Growth</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            HappyStats makes it simple to track, visualize, and analyze your personal data with beautiful charts and insights.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup">
              <Button size="lg" className="text-lg px-8 py-3">
                Start Free - 3 Charts Included
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="#pricing">
              <Button variant="outline" size="lg" className="text-lg px-8 py-3">
                View Pricing
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Everything You Need to Track Your Progress</h3>
            <p className="text-xl text-gray-600">Powerful features made simple</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center">
              <CardHeader>
                <BarChart3 className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <CardTitle>Beautiful Charts</CardTitle>
                <CardDescription>
                  Create stunning visualizations of your data with automatic trending lines
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="text-center">
              <CardHeader>
                <TrendingUp className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <CardTitle>Smart Insights</CardTitle>
                <CardDescription>
                  Get automatic insights and trends from your data patterns
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="text-center">
              <CardHeader>
                <Users className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <CardTitle>Easy Sharing</CardTitle>
                <CardDescription>
                  Export your data and share your insights with others
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Plan</h3>
            <p className="text-xl text-gray-600">Start free and upgrade as you grow</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <Card className="relative">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Free</CardTitle>
                <CardDescription className="text-3xl font-bold">€0</CardDescription>
                <CardDescription>Perfect for getting started</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  <li className="flex items-center">
                    <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                    Up to 3 charts
                  </li>
                  <li className="flex items-center">
                    <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                    Basic chart features
                  </li>
                  <li className="flex items-center">
                    <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                    CSV export
                  </li>
                </ul>
                <Link href="/auth/signup" className="block">
                  <Button className="w-full" variant="outline">
                    Get Started
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Monthly Plan */}
            <Card className="relative border-2 border-blue-500">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                  Popular
                </span>
              </div>
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Monthly</CardTitle>
                <CardDescription className="text-3xl font-bold">
                  €1 <span className="text-lg font-normal">first month</span>
                </CardDescription>
                <CardDescription>Then €9.99/month</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  <li className="flex items-center">
                    <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                    Unlimited charts
                  </li>
                  <li className="flex items-center">
                    <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                    Priority support
                  </li>
                  <li className="flex items-center">
                    <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                    Advanced features
                  </li>
                  <li className="flex items-center">
                    <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                    CSV import/export
                  </li>
                </ul>
                <Link href="/auth/signup" className="block">
                  <Button className="w-full bg-blue-500 hover:bg-blue-600">
                    Start Free Trial
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Lifetime Plan */}
            <Card className="relative">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Lifetime</CardTitle>
                <CardDescription className="text-3xl font-bold">€99.99</CardDescription>
                <CardDescription>One-time payment</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  <li className="flex items-center">
                    <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                    Everything in Monthly
                  </li>
                  <li className="flex items-center">
                    <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                    Lifetime access
                  </li>
                  <li className="flex items-center">
                    <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                    Super support
                  </li>
                  <li className="flex items-center">
                    <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                    All future features
                  </li>
                </ul>
                <Link href="/auth/signup" className="block">
                  <Button className="w-full">
                    Get Lifetime Access
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* AI Feature Tease */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center mb-6">
            <Zap className="h-12 w-12 text-yellow-300 mr-4" />
            <h3 className="text-3xl font-bold">Coming Soon: AI Assistant</h3>
          </div>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            Our AI assistant will analyze your data patterns, provide intelligent insights, and help you make better decisions based on your personal metrics.
          </p>
          <div className="flex items-center justify-center space-x-8 text-lg">
            <div className="flex items-center">
              <div className="h-3 w-3 bg-green-400 rounded-full mr-2 animate-pulse"></div>
              Smart pattern recognition
            </div>
            <div className="flex items-center">
              <div className="h-3 w-3 bg-green-400 rounded-full mr-2 animate-pulse"></div>
              Predictive analytics
            </div>
            <div className="flex items-center">
              <div className="h-3 w-3 bg-green-400 rounded-full mr-2 animate-pulse"></div>
              Personalized recommendations
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <BarChart3 className="h-8 w-8 text-blue-400 mr-2" />
              <h4 className="text-xl font-bold">HappyStats</h4>
            </div>
            <div className="flex space-x-6">
              <Link href="/auth/signin" className="hover:text-blue-400">
                Sign In
              </Link>
              <Link href="/auth/signup" className="hover:text-blue-400">
                Sign Up
              </Link>
              <Link href="#" className="hover:text-blue-400">
                Privacy
              </Link>
              <Link href="#" className="hover:text-blue-400">
                Terms
              </Link>
            </div>
          </div>
          <div className="mt-8 text-center text-gray-400">
            <p>&copy; 2024 HappyStats. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}