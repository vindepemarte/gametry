"use client"

import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Plus, Edit, Trash2, Download, Upload, ArrowLeft } from "lucide-react"
import { format } from "date-fns"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { toast } from "sonner"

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

export default function ChartDetail() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const [chart, setChart] = useState<Chart | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAddDataPointOpen, setIsAddDataPointOpen] = useState(false)
  const [isEditChartOpen, setIsEditChartOpen] = useState(false)
  const [newDataPoint, setNewDataPoint] = useState({
    name: "",
    measurement: "",
    date: new Date()
  })
  const [editedChart, setEditedChart] = useState({
    name: "",
    category: "",
    description: ""
  })
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined
    to: Date | undefined
  }>({
    from: undefined,
    to: undefined
  })

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
    }
  }, [status, router])

  useEffect(() => {
    if (session && params.id) {
      fetchChart()
    }
  }, [session, params.id])

  const fetchChart = async () => {
    try {
      const response = await fetch(`/api/charts/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setChart(data)
        setEditedChart({
          name: data.name,
          category: data.category,
          description: data.description || ""
        })
      } else {
        toast.error("Chart not found")
        router.push("/dashboard")
      }
    } catch (error) {
      toast.error("Failed to fetch chart")
      router.push("/dashboard")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddDataPoint = async () => {
    if (!newDataPoint.name || !newDataPoint.measurement || !newDataPoint.date) {
      toast.error("Please fill in all fields")
      return
    }

    try {
      const response = await fetch(`/api/charts/${params.id}/data-points`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: newDataPoint.name,
          measurement: parseFloat(newDataPoint.measurement),
          date: newDataPoint.date.toISOString()
        })
      })

      if (response.ok) {
        toast.success("Data point added successfully")
        setNewDataPoint({
          name: "",
          measurement: "",
          date: new Date()
        })
        setIsAddDataPointOpen(false)
        fetchChart()
      } else {
        toast.error("Failed to add data point")
      }
    } catch (error) {
      toast.error("Failed to add data point")
    }
  }

  const handleUpdateChart = async () => {
    if (!editedChart.name || !editedChart.category) {
      toast.error("Please fill in all required fields")
      return
    }

    try {
      const response = await fetch(`/api/charts/${params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(editedChart)
      })

      if (response.ok) {
        toast.success("Chart updated successfully")
        setIsEditChartOpen(false)
        fetchChart()
      } else {
        toast.error("Failed to update chart")
      }
    } catch (error) {
      toast.error("Failed to update chart")
    }
  }

  const handleDeleteDataPoint = async (dataPointId: string) => {
    try {
      const response = await fetch(`/api/charts/${params.id}/data-points/${dataPointId}`, {
        method: "DELETE"
      })

      if (response.ok) {
        toast.success("Data point deleted successfully")
        fetchChart()
      } else {
        toast.error("Failed to delete data point")
      }
    } catch (error) {
      toast.error("Failed to delete data point")
    }
  }

  const handleExportCSV = () => {
    if (!chart) return

    const headers = ["Name", "Measurement", "Date"]
    const rows = chart.dataPoints.map(dp => [
      dp.name,
      dp.measurement.toString(),
      new Date(dp.date).toLocaleDateString()
    ])

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${chart.name}-data.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const filteredDataPoints = chart?.dataPoints.filter(dp => {
    if (!dateRange.from && !dateRange.to) return true
    const dpDate = new Date(dp.date)
    if (dateRange.from && dpDate < dateRange.from) return false
    if (dateRange.to && dpDate > dateRange.to) return false
    return true
  }) || []

  const chartData = filteredDataPoints.map(dp => ({
    date: new Date(dp.date).toLocaleDateString(),
    measurement: dp.measurement,
    name: dp.name
  }))

  if (status === "loading" || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!session || !chart) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => router.push("/dashboard")}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <div className="flex items-center">
                <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center mr-2">
                  <span className="text-white font-bold text-sm">HS</span>
                </div>
                <h1 className="text-2xl font-bold text-gray-900">{chart.name}</h1>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline">{chart.category}</Badge>
              <Button variant="outline" onClick={handleExportCSV}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
              <Dialog open={isEditChartOpen} onOpenChange={setIsEditChartOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Chart
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Edit Chart</DialogTitle>
                    <DialogDescription>
                      Update your chart details
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Chart Name</Label>
                      <Input
                        id="name"
                        value={editedChart.name}
                        onChange={(e) => setEditedChart({ ...editedChart, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select value={editedChart.category} onValueChange={(value) => setEditedChart({ ...editedChart, category: value })}>
                        <SelectTrigger>
                          <SelectValue />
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
                      <Label htmlFor="description">Description</Label>
                      <Input
                        id="description"
                        value={editedChart.description}
                        onChange={(e) => setEditedChart({ ...editedChart, description: e.target.value })}
                        placeholder="Brief description of your chart"
                      />
                    </div>
                    <Button onClick={handleUpdateChart} className="w-full">
                      Update Chart
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Chart Section */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Data Visualization</CardTitle>
                    <CardDescription>Your chart with trending line</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-[300px] justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {dateRange.from ? (
                            dateRange.to ? (
                              <>
                                {format(dateRange.from, "LLL dd, y")} -{" "}
                                {format(dateRange.to, "LLL dd, y")}
                              </>
                            ) : (
                              format(dateRange.from, "LLL dd, y")
                            )
                          ) : (
                            <span>Pick a date range</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          initialFocus
                          mode="range"
                          defaultMonth={dateRange.from}
                          selected={{
                            from: dateRange.from,
                            to: dateRange.to
                          }}
                          onSelect={(range) => setDateRange(range || { from: undefined, to: undefined })}
                          numberOfMonths={2}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {chartData.length > 0 ? (
                  <div className="h-96">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="measurement"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-96 flex items-center justify-center text-gray-500">
                    <div className="text-center">
                      <div className="text-lg font-medium mb-2">No data to display</div>
                      <div className="text-sm">Add your first data point to see the chart</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Data Points Section */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Data Points</CardTitle>
                    <CardDescription>
                      {filteredDataPoints.length} data points
                    </CardDescription>
                  </div>
                  <Dialog open={isAddDataPointOpen} onOpenChange={setIsAddDataPointOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-1" />
                        Add
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Data Point</DialogTitle>
                        <DialogDescription>
                          Add a new measurement to your chart
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="name">Name</Label>
                          <Input
                            id="name"
                            value={newDataPoint.name}
                            onChange={(e) => setNewDataPoint({ ...newDataPoint, name: e.target.value })}
                            placeholder="e.g., Morning weight"
                          />
                        </div>
                        <div>
                          <Label htmlFor="measurement">Measurement</Label>
                          <Input
                            id="measurement"
                            type="number"
                            step="0.1"
                            value={newDataPoint.measurement}
                            onChange={(e) => setNewDataPoint({ ...newDataPoint, measurement: e.target.value })}
                            placeholder="e.g., 70.5"
                          />
                        </div>
                        <div>
                          <Label htmlFor="date">Date</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className="w-full justify-start text-left font-normal"
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {newDataPoint.date ? (
                                  format(newDataPoint.date, "PPP")
                                ) : (
                                  <span>Pick a date</span>
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={newDataPoint.date}
                                onSelect={(date) => {
                                  if (date) {
                                    setNewDataPoint({ ...newDataPoint, date })
                                  }
                                }}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                        <Button onClick={handleAddDataPoint} className="w-full">
                          Add Data Point
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {filteredDataPoints.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      No data points found
                    </div>
                  ) : (
                    filteredDataPoints.map((dataPoint) => (
                      <div
                        key={dataPoint.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <div className="font-medium">{dataPoint.name}</div>
                          <div className="text-sm text-gray-600">
                            {new Date(dataPoint.date).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="font-medium text-blue-600">
                            {dataPoint.measurement}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteDataPoint(dataPoint.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}