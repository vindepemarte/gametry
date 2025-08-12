import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const chart = await db.chart.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!chart) {
      return NextResponse.json({ error: "Chart not found" }, { status: 404 })
    }

    const dataPoints = await db.dataPoint.findMany({
      where: {
        chartId: params.id
      },
      orderBy: {
        date: "desc"
      }
    })

    return NextResponse.json(dataPoints)
  } catch (error) {
    console.error("Error fetching data points:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const chart = await db.chart.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!chart) {
      return NextResponse.json({ error: "Chart not found" }, { status: 404 })
    }

    const { name, measurement, date } = await request.json()

    if (!name || measurement === undefined || !date) {
      return NextResponse.json({ error: "Name, measurement, and date are required" }, { status: 400 })
    }

    const dataPoint = await db.dataPoint.create({
      data: {
        name,
        measurement: parseFloat(measurement),
        date: new Date(date),
        chartId: params.id
      }
    })

    return NextResponse.json(dataPoint)
  } catch (error) {
    console.error("Error creating data point:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}