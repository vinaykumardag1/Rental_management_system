import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const result = await prisma.$queryRaw<[{ size: string }]>`
      SELECT pg_size_pretty(pg_database_size(current_database())) AS size;
    `;

    const size = result[0]?.size ?? "Unknown";

    return NextResponse.json({
      status: "healthy",
      database: "connected",
      size,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check DB error:", error);
    return NextResponse.json(
      {
        status: "unhealthy",
        database: "disconnected",
      },
      { status: 500 }
    );
  }
}