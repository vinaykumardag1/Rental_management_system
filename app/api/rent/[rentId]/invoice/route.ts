import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ rentId: string }> }
) {
  try {
    const { rentId } = await params;
    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const rent = await prisma.rent.findUnique({
      where: { id: rentId },
      include: {
        pg: {
          include: {
            owner: { select: { name: true, phone: true, email: true } },
            settings: true,
          },
        },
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
    });

    if (!rent) {
      return NextResponse.json({ error: "Invoice record not found" }, { status: 404 });
    }

    return NextResponse.json(rent);
  } catch (error: any) {
    console.error("Fetch rent invoice error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
