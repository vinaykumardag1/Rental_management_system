import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const generateRentSchema = z.object({
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2025).max(2035),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || !role) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rentWhere: any = pgId === "all" ? {} : { pgId };

    if (role === "TENANT") {
      // Find tenant profile first
      const tenant = await prisma.tenant.findUnique({
        where: { userId },
      });
      if (!tenant) {
        return NextResponse.json({ error: "Tenant profile not found" }, { status: 404 });
      }
      rentWhere.tenantId = tenant.id;
    } else if (role !== "SUPER_ADMIN") {
      if (pgId === "all") {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }

      const pg = await prisma.pG.findFirst({
        where: { id: pgId },
        select: { id: true, ownerId: true, managerId: true },
      });

      if (!pg) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }

      const staffMembership = await prisma.staff.findFirst({
        where: { pgId, userId },
        select: { id: true },
      });

      const hasAccess = pg.ownerId === userId || pg.managerId === userId || !!staffMembership;
      if (!hasAccess) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }
    }

    const rents = await prisma.rent.findMany({
      where: rentWhere,
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
          },
        },
        bed: {
          include: {
            room: true,
          },
        },
        payments: {
          include: {
            collectedBy: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        invoice: true,
        pg: {
          select: {
            id: true,
            name: true,
            settings: true,
          },
        },
      },
      orderBy: [
        { year: "desc" },
        { month: "desc" },
      ],
    });

    return NextResponse.json(rents);
  } catch (error: any) {
    console.error("Fetch rents error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Owner, Manager or Admin privileges required" }, { status: 403 });
    }

    if (pgId === "all") {
      return NextResponse.json({ error: "Cannot batch generate rents in system-wide view. Please select a specific property." }, { status: 400 });
    }

    const body = await request.json();
    const result = generateRentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const { month, year } = result.data;

    // Get PG details to read default rates
    const pg = await prisma.pG.findUnique({
      where: { id: pgId },
    });

    if (!pg) {
      return NextResponse.json({ error: "PG property not found" }, { status: 404 });
    }

    // Get all active tenants in this PG who have a bed allocated
    const tenants = await prisma.tenant.findMany({
      where: {
        pgId,
        status: "ACTIVE",
        bedId: { not: null },
      },
      include: {
        bed: {
          include: {
            room: true,
          },
        },
      },
    });

    let generatedCount = 0;
    let skippedCount = 0;

    const rentPromises = tenants.map(async (tenant) => {
      // Check if rent record already exists for this tenant in this month/year
      const existingRent = await prisma.rent.findUnique({
        where: {
          tenantId_month_year: {
            tenantId: tenant.id,
            month,
            year,
          },
        },
      });

      if (existingRent) {
        skippedCount++;
        return;
      }

      // Skip tenants without an allocated bed/room (safety for TypeScript and runtime)
      const bed = tenant.bed;
      if (!bed || !bed.room) {
        skippedCount++;
        return;
      }

      const rentAmount = bed.room.rentAmount;
      const foodAmount = pg.foodCharges;
      const maintenanceAmount = bed.room.maintenanceAmount;
      const waterAmount = pg.waterRate; // default rates
      const electricityAmount = pg.electricityRate;

      const totalAmount =
        rentAmount.toNumber() +
        foodAmount.toNumber() +
        maintenanceAmount.toNumber() +
        waterAmount.toNumber() +
        electricityAmount.toNumber();

      // Due date set to the 5th of that rent month
      const dueDate = new Date(year, month - 1, 5);

      await prisma.rent.create({
        data: {
          tenantId: tenant.id,
          pgId,
          bedId: tenant.bedId!,
          month,
          year,
          rentAmount,
          foodAmount,
          maintenanceAmount,
          waterAmount,
          electricityAmount,
          totalAmount,
          totalPaid: 0,
          remainingBalance: totalAmount,
          status: "UNPAID",
          dueDate,
        },
      });

      generatedCount++;
    });

    await Promise.all(rentPromises);

    return NextResponse.json({
      message: `Rent sheets generation complete. Generated: ${generatedCount}, Skipped (Already generated): ${skippedCount}`,
    }, { status: 201 });
  } catch (error: any) {
    console.error("Rent batch generation error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
