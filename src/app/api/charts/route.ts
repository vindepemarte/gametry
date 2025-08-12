import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const charts = await db.chart.findMany({
      where: {
        userId: session.user.id
      },
      include: {
        dataPoints: {
          orderBy: {
            date: "asc"
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    return NextResponse.json(charts)
  } catch (error) {
    console.error("Error fetching charts:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, category, description } = await request.json()

    if (!name || !category) {
      return NextResponse.json({ error: "Name and category are required" }, { status: 400 })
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

    const chart = await db.chart.create({
      data: {
        name,
        category,
        description,
        userId: session.user.id
      },
      include: {
        dataPoints: true
      }
    })

    return NextResponse.json(chart)
  } catch (error) {
    console.error("Error creating chart:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}