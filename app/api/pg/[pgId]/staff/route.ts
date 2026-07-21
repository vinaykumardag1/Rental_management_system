import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;

    const staffList = await prisma.staff.findMany({
      where: { pgId },
      select: {
        id: true,
        name: true,
        phone: true,
        role: true,
        shift: true,
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(staffList);
  } catch (error: any) {
    console.error("Fetch staff list error:", error);
    return NextResponse.json({ error: "Failed to fetch staff" }, { status: 500 });
  }
}
