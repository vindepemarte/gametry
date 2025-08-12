import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    const chartName = formData.get("chartName") as string
    const chartCategory = formData.get("chartCategory") as string

    if (!file || !chartName || !chartCategory) {
      return NextResponse.json({ error: "File, chart name, and category are required" }, { status: 400 })
    }

    // Check if user has reached chart limit
    if (session.user.subscriptionTier === "FREE") {
      const chartCount = await db.chart.count({
        where: {
          userId: session.user.id
        }
      })

      if (chartCount >= 3) {
        return NextResponse.json({ error: "Free accounts are limited to 3 charts" }, { status: 403 })
      }
    }

    const csvContent = await file.text()
    const lines = csvContent.split("\n").filter(line => line.trim())
    
    if (lines.length < 2) {
      return NextResponse.json({ error: "CSV must contain at least a header and one data row" }, { status: 400 })
    }

    const headers = lines[0].split(",").map(h => h.trim().replace(/"/g, ""))
    const nameIndex = headers.findIndex(h => h.toLowerCase().includes("name"))
    const measurementIndex = headers.findIndex(h => h.toLowerCase().includes("measurement") || h.toLowerCase().includes("value"))
    const dateIndex = headers.findIndex(h => h.toLowerCase().includes("date"))

    if (nameIndex === -1 || measurementIndex === -1 || dateIndex === -1) {
      return NextResponse.json({ error: "CSV must contain columns for name, measurement, and date" }, { status: 400 })
    }

    // Create the chart
    const chart = await db.chart.create({
      data: {
        name: chartName,
        category: chartCategory,
        userId: session.user.id
      }
    })

    // Parse data points
    const dataPoints = []
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map(v => v.trim().replace(/"/g, ""))
      
      if (values.length >= Math.max(nameIndex, measurementIndex, dateIndex) + 1) {
        const name = values[nameIndex]
        const measurement = parseFloat(values[measurementIndex])
        const dateStr = values[dateIndex]

        if (name && !isNaN(measurement) && dateStr) {
          // Try to parse the date
          const date = new Date(dateStr)
          if (!isNaN(date.getTime())) {
            dataPoints.push({
              name,
              measurement,
              date,
              chartId: chart.id
            })
          }
        }
      }
    }

    if (dataPoints.length === 0) {
      // Delete the chart if no valid data points
      await db.chart.delete({
        where: { id: chart.id }
      })
      return NextResponse.json({ error: "No valid data points found in CSV" }, { status: 400 })
    }

    // Create all data points
    await db.dataPoint.createMany({
      data: dataPoints
    })

    return NextResponse.json({
      message: "Chart created successfully",
      chart: {
        id: chart.id,
        name: chart.name,
        category: chart.category,
        dataPointsCount: dataPoints.length
      }
    })
  } catch (error) {
    console.error("Error importing CSV:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}