import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";
import { updateRentTotalsAndStatus } from "@/lib/rentUtils";

const updateRentSchema = z.object({
  rentAmount: z.number().nonnegative(),
  foodAmount: z.number().nonnegative().default(0),
  electricityAmount: z.number().nonnegative().default(0),
  waterAmount: z.number().nonnegative().default(0),
  laundryAmount: z.number().nonnegative().default(0),
  maintenanceAmount: z.number().nonnegative().default(0),
  parkingAmount: z.number().nonnegative().default(0),
  lateFee: z.number().nonnegative().default(0),
  prevBalance: z.number().default(0),
  totalAmount: z.number().optional(),
  status: z.enum(["PAID", "UNPAID", "PARTIAL", "PARTIALLY_PAID", "OVERDUE"]).optional(),
  dueDate: z.string(),
});

async function checkAccess(request: Request, pgId: string) {
  const userId = request.headers.get("x-user-id");
  const role = request.headers.get("x-user-role");

  if (!userId || !role) {
    return { authorized: false, error: "Unauthorized", status: 401 };
  }

  if (role === "SUPER_ADMIN") {
    return { authorized: true, role, userId };
  }

  if (pgId === "all") {
    return { authorized: false, error: "Access denied", status: 403 };
  }

  // Check if owner or manager
  const pg = await prisma.pG.findFirst({
    where: {
      id: pgId,
      OR: [
        { ownerId: userId },
        { managerId: userId },
      ],
    },
  });

  if (!pg) {
    return { authorized: false, error: "Access denied", status: 403 };
  }

  return { authorized: true, role, userId };
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ pgId: string; rentId: string }> }
) {
  try {
    const { pgId, rentId } = await params;
    const access = await checkAccess(request, pgId);
    if (!access.authorized) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const rent = await prisma.rent.findFirst({
      where: {
        id: rentId,
        ...(access.role !== "SUPER_ADMIN" ? { pgId } : {}),
      },
    });

    if (!rent) {
      return NextResponse.json({ error: "Rent record not found" }, { status: 404 });
    }

    const body = await request.json();
    const result = updateRentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const data = result.data;
    
    // Calculate total amount if not explicitly provided
    const calculatedTotal = data.totalAmount !== undefined ? data.totalAmount : (
      data.rentAmount +
      data.foodAmount +
      data.electricityAmount +
      data.waterAmount +
      data.laundryAmount +
      data.maintenanceAmount +
      data.parkingAmount +
      data.lateFee +
      data.prevBalance
    );

    const updatedRent = await prisma.$transaction(async (tx) => {
      // 1. Update the base fields
      await tx.rent.update({
        where: { id: rentId },
        data: {
          rentAmount: data.rentAmount,
          foodAmount: data.foodAmount,
          electricityAmount: data.electricityAmount,
          waterAmount: data.waterAmount,
          laundryAmount: data.laundryAmount,
          maintenanceAmount: data.maintenanceAmount,
          parkingAmount: data.parkingAmount,
          lateFee: data.lateFee,
          prevBalance: data.prevBalance,
          totalAmount: calculatedTotal,
          dueDate: new Date(data.dueDate),
        },
      });

      // 2. Automatically recalculate status and balance aggregates
      return await updateRentTotalsAndStatus(tx, rentId);
    });

    return NextResponse.json(updatedRent);
  } catch (error: any) {
    console.error("Update rent error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ pgId: string; rentId: string }> }
) {
  try {
    const { pgId, rentId } = await params;
    const access = await checkAccess(request, pgId);
    if (!access.authorized) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const rent = await prisma.rent.findFirst({
      where: {
        id: rentId,
        ...(access.role !== "SUPER_ADMIN" ? { pgId } : {}),
      },
    });

    if (!rent) {
      return NextResponse.json({ error: "Rent record not found" }, { status: 404 });
    }

    await prisma.rent.delete({
      where: { id: rentId },
    });

    return NextResponse.json({ message: "Rent record deleted successfully" });
  } catch (error: any) {
    console.error("Delete rent error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
