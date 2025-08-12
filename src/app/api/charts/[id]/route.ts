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
      },
      include: {
        dataPoints: {
          orderBy: {
            date: "asc"
          }
        }
      }
    })

    if (!chart) {
      return NextResponse.json({ error: "Chart not found" }, { status: 404 })
    }

    return NextResponse.json(chart)
  } catch (error) {
    console.error("Error fetching chart:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, category, description } = await request.json()

    const chart = await db.chart.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!chart) {
      return NextResponse.json({ error: "Chart not found" }, { status: 404 })
    }

    const updatedChart = await db.chart.update({
      where: {
        id: params.id
      },
      data: {
        name: name || chart.name,
        category: category || chart.category,
        description: description !== undefined ? description : chart.description
      },
      include: {
        dataPoints: {
          orderBy: {
            date: "asc"
          }
        }
      }
    })

    return NextResponse.json(updatedChart)
  } catch (error) {
    console.error("Error updating chart:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(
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

    await db.chart.delete({
      where: {
        id: params.id
      }
    })

    return NextResponse.json({ message: "Chart deleted successfully" })
  } catch (error) {
    console.error("Error deleting chart:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}