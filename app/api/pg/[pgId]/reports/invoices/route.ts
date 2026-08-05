import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Management access required" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const now = new Date();
    const month = parseInt(searchParams.get("month") || (now.getMonth() + 1).toString(), 10);
    const year = parseInt(searchParams.get("year") || now.getFullYear().toString(), 10);

    const pg = await prisma.pG.findUnique({
      where: { id: pgId },
      include: {
        owner: { select: { name: true, phone: true, email: true } },
        settings: true,
      },
    });

    if (!pg) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const rents = await prisma.rent.findMany({
      where: { pgId, month, year },
      include: {
        tenant: {
          include: {
            bed: {
              include: {
                room: {
                  include: {
                    floor: true,
                  },
                },
              },
            },
          },
        },
        payments: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      property: pg,
      month,
      year,
      count: rents.length,
      invoices: rents,
    });
  } catch (error: any) {
    console.error("Fetch batch invoices error:", error);
    return NextResponse.json({ error: "Failed to load batch invoices" }, { status: 500 });
  }
}
