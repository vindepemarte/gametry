import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; dataPointId: string } }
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

    const dataPoint = await db.dataPoint.findFirst({
      where: {
        id: params.dataPointId,
        chartId: params.id
      }
    })

    if (!dataPoint) {
      return NextResponse.json({ error: "Data point not found" }, { status: 404 })
    }

    await db.dataPoint.delete({
      where: {
        id: params.dataPointId
      }
    })

    return NextResponse.json({ message: "Data point deleted successfully" })
  } catch (error) {
    console.error("Error deleting data point:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}