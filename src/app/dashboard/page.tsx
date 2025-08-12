"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, BarChart3, Edit, Trash2, Filter, Upload, Crown } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import UpgradeModal from "@/components/upgrade-modal"

interface Chart {
  id: string
  name: string
  category: string
  description?: string
  createdAt: string
  dataPoints: DataPoint[]
}

interface DataPoint {
  id: string
  name: string
  measurement: number
  date: string
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [charts, setCharts] = useState<Chart[]>([])
  const [filteredCharts, setFilteredCharts] = useState<Chart[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false)
  const [newChart, setNewChart] = useState({
    name: "",
    category: "",
    description: ""
  })
  const [importData, setImportData] = useState({
    chartName: "",
    chartCategory: "",
    file: null as File | null
  })
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchCharts()
    }
  }, [session])

  useEffect(() => {
    filterCharts()
  }, [charts, searchTerm, selectedCategory])

  const fetchCharts = async () => {
    try {
      const response = await fetch("/api/charts")
      if (response.ok) {
        const data = await response.json()
        setCharts(data)
      }
    } catch (error) {
      toast.error("Failed to fetch charts")
    }
  }

  const filterCharts = () => {
    let filtered = charts

    if (searchTerm) {
      filtered = filtered.filter(chart =>
        chart.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter(chart => chart.category === selectedCategory)
    }

    setFilteredCharts(filtered)
  }

  const handleCreateChart = async () => {
    if (!newChart.name || !newChart.category) {
      toast.error("Please fill in all required fields")
      return
    }

    // Check if user has reached chart limit
    if (session?.user?.subscriptionTier === "FREE" && charts.length >= 3) {
      toast.error("Free accounts are limited to 3 charts. Upgrade to create more!")
      return
    }

    try {
      const response = await fetch("/api/charts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(newChart)
      })

      if (response.ok) {
        toast.success("Chart created successfully")
        setNewChart({ name: "", category: "", description: "" })
        setIsCreateDialogOpen(false)
        fetchCharts()
      } else {
        toast.error("Failed to create chart")
      }
    } catch (error) {
      toast.error("Failed to create chart")
    }
  }

  const handleDeleteChart = async (chartId: string) => {
    try {
      const response = await fetch(`/api/charts/${chartId}`, {
        method: "DELETE"
      })

      if (response.ok) {
        toast.success("Chart deleted successfully")
        fetchCharts()
      } else {
        toast.error("Failed to delete chart")
      }
    } catch (error) {
      toast.error("Failed to delete chart")
    }
  }

  const handleImportCSV = async () => {
    if (!importData.chartName || !importData.chartCategory || !importData.file) {
      toast.error("Please fill in all fields and select a file")
      return
    }

    // Check if user has reached chart limit
    if (session?.user?.subscriptionTier === "FREE" && charts.length >= 3) {
      toast.error("Free accounts are limited to 3 charts. Upgrade to create more!")
      return
    }

    const formData = new FormData()
    formData.append("file", importData.file)
    formData.append("chartName", importData.chartName)
    formData.append("chartCategory", importData.chartCategory)

    try {
      const response = await fetch("/api/charts/import", {
        method: "POST",
        body: formData
      })

      if (response.ok) {
        const result = await response.json()
        toast.success(`Chart "${result.chart.name}" created with ${result.chart.dataPointsCount} data points`)
        setImportData({
          chartName: "",
          chartCategory: "",
          file: null
        })
        setIsImportDialogOpen(false)
        fetchCharts()
      } else {
        const error = await response.json()
        toast.error(error.error || "Failed to import CSV")
      }
    } catch (error) {
      toast.error("Failed to import CSV")
    }
  }

  const handleUpgrade = async (plan: "monthly" | "lifetime") => {
    try {
      const response = await fetch("/api/checkout/create-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ planType: plan })
      })

      if (response.ok) {
        const { url } = await response.json()
        if (url) {
          window.location.href = url
        }
      } else {
        toast.error("Failed to initiate checkout")
      }
    } catch (error) {
      toast.error("Failed to initiate checkout")
    }
  }

  const categories = Array.from(new Set(charts.map(chart => chart.category)))

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-blue-600 mr-2" />
              <h1 className="text-2xl font-bold text-gray-900">HappyStats</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Badge variant={session.user.subscriptionTier === "FREE" ? "secondary" : "default"}>
                  {session.user.subscriptionTier === "FREE" ? (
                    "Free"
                  ) : session.user.subscriptionTier === "MONTHLY" ? (
                    <div className="flex items-center">
                      <Crown className="h-3 w-3 mr-1" />
                      Monthly
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <Crown className="h-3 w-3 mr-1" />
                      Lifetime
                    </div>
                  )}
                </Badge>
                {session.user.subscriptionTier === "FREE" && (
                  <div className="flex space-x-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsUpgradeModalOpen(true)}
                      className="text-xs"
                    >
                      €1/mo
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setIsUpgradeModalOpen(true)}
                      className="text-xs"
                    >
                      €99.99
                    </Button>
                  </div>
                )}
              </div>
              <span className="text-sm text-gray-600">
                {charts.length}/3 charts {session.user.subscriptionTier === "FREE" && "(Free limit)"}
              </span>
              <Button variant="outline" onClick={() => router.push("/")}>
                Home
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
            <p className="text-gray-600 mt-2">Manage your charts and track your data</p>
          </div>
          <div className="flex space-x-2">
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Chart
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Chart</DialogTitle>
                  <DialogDescription>
                    Create a new chart to start tracking your data
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Chart Name</Label>
                    <Input
                      id="name"
                      value={newChart.name}
                      onChange={(e) => setNewChart({ ...newChart, name: e.target.value })}
                      placeholder="e.g., Weight Tracking"
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select value={newChart.category} onValueChange={(value) => setNewChart({ ...newChart, category: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="health">Health</SelectItem>
                        <SelectItem value="fitness">Fitness</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="productivity">Productivity</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Input
                      id="description"
                      value={newChart.description}
                      onChange={(e) => setNewChart({ ...newChart, description: e.target.value })}
                      placeholder="Brief description of your chart"
                    />
                  </div>
                  <Button onClick={handleCreateChart} className="w-full">
                    Create Chart
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Upload className="h-4 w-4 mr-2" />
                  Import CSV
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Import CSV</DialogTitle>
                  <DialogDescription>
                    Import data from a CSV file to create a new chart
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="chartName">Chart Name</Label>
                    <Input
                      id="chartName"
                      value={importData.chartName}
                      onChange={(e) => setImportData({ ...importData, chartName: e.target.value })}
                      placeholder="e.g., Imported Health Data"
                    />
                  </div>
                  <div>
                    <Label htmlFor="chartCategory">Category</Label>
                    <Select value={importData.chartCategory} onValueChange={(value) => setImportData({ ...importData, chartCategory: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="health">Health</SelectItem>
                        <SelectItem value="fitness">Fitness</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="productivity">Productivity</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="file">CSV File</Label>
                    <Input
                      id="file"
                      type="file"
                      accept=".csv"
                      onChange={(e) => setImportData({ ...importData, file: e.target.files?.[0] || null })}
                    />
                    <p className="text-sm text-gray-600 mt-1">
                      CSV should have columns: Name, Measurement, Date
                    </p>
                  </div>
                  <Button onClick={handleImportCSV} className="w-full">
                    Import CSV
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search charts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        {filteredCharts.length === 0 ? (
          <div className="text-center py-12">
            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No charts found</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm || selectedCategory !== "all" 
                ? "Try adjusting your filters or create a new chart."
                : "Create your first chart to start tracking your data."
              }
            </p>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Chart
                </Button>
              </DialogTrigger>
            </Dialog>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCharts.map((chart) => (
              <Card key={chart.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{chart.name}</CardTitle>
                      <CardDescription className="flex items-center mt-1">
                        <Badge variant="outline" className="mr-2">
                          {chart.category}
                        </Badge>
                        {chart.dataPoints.length} data points
                      </CardDescription>
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push(`/charts/${chart.id}`)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteChart(chart.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-gray-600">
                    <p>Created: {new Date(chart.createdAt).toLocaleDateString()}</p>
                    {chart.description && (
                      <p className="mt-2">{chart.description}</p>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    className="w-full mt-4"
                    onClick={() => router.push(`/charts/${chart.id}`)}
                  >
                    View Chart
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      {isUpgradeModalOpen && (
        <UpgradeModal onClose={() => setIsUpgradeModalOpen(false)} />
      )}
    </div>
  )
}