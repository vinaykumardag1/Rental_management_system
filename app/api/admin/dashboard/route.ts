import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden: Super Admin only" }, { status: 403 });
    }

    // 1. Fetch system-wide counts
    const totalPGs = await prisma.pG.count();
    
    const roleCounts = await prisma.user.groupBy({
      by: ["role"],
      _count: true,
    });
    
    const userBreakdown = {
      SUPER_ADMIN: 0,
      PG_OWNER: 0,
      MANAGER: 0,
      STAFF: 0,
      TENANT: 0,
    };
    
    roleCounts.forEach((rc) => {
      if (rc.role in userBreakdown) {
        userBreakdown[rc.role as keyof typeof userBreakdown] = rc._count;
      }
    });

    const activeTenants = await prisma.tenant.count({
      where: { status: "ACTIVE" },
    });

    // 2. Bed status counts system-wide (Optimized with groupBy)
    const bedCounts = await prisma.bed.groupBy({
      by: ["status"],
      _count: true,
    });

    let totalBeds = 0;
    let occupiedBeds = 0;
    let vacantBeds = 0;
    let reservedBeds = 0;
    let maintenanceBeds = 0;

    bedCounts.forEach((bc) => {
      const count = bc._count;
      totalBeds += count;
      if (bc.status === "OCCUPIED") {
        occupiedBeds = count;
      } else if (bc.status === "VACANT") {
        vacantBeds = count;
      } else if (bc.status === "RESERVED") {
        reservedBeds = count;
      } else if (bc.status === "MAINTENANCE" || bc.status === "CLEANING") {
        maintenanceBeds += count;
      }
    });
    const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    // 3. Rent & Payments stats for current month system-wide (Optimized with groupBy)
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const rentGrouped = await prisma.rent.groupBy({
      where: { month: currentMonth, year: currentYear },
      by: ["status"],
      _sum: {
        totalAmount: true,
      },
    });

    let totalInvoiced = 0;
    let collectedRent = 0;
    let pendingRent = 0;

    rentGrouped.forEach((rg) => {
      const sum = Number(rg._sum.totalAmount || 0);
      totalInvoiced += sum;
      if (rg.status === "PAID") {
        collectedRent = sum;
      } else if (rg.status === "UNPAID" || rg.status === "PARTIAL") {
        pendingRent += sum;
      }
    });

    // 4. Expenses for current month system-wide
    const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfMonth = new Date(currentYear, currentMonth, 0);

    const monthlyExpensesData = await prisma.expense.aggregate({
      where: {
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
      _sum: {
        amount: true,
      },
    });

    const monthlyExpenses = Number(monthlyExpensesData._sum.amount || 0);

    // 5. Active complaints system-wide
    const openComplaints = await prisma.complaint.count({
      where: {
        status: { in: ["NEW", "ASSIGNED", "IN_PROGRESS"] },
      },
    });

    // 6. Detailed list of all PGs with metrics (Optimized to avoid loading full room/bed hierarchies)
    const pgs = await prisma.pG.findMany({
      select: {
        id: true,
        name: true,
        address: true,
        phone: true,
        owner: {
          select: {
            name: true,
            email: true,
            phone: true,
          },
        },
        _count: {
          select: {
            tenants: {
              where: { status: "ACTIVE" },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Batch fetch rooms and beds with precise selects
    const roomsData = await prisma.room.findMany({
      select: {
        floor: {
          select: { pgId: true },
        },
      },
    });

    const bedsData = await prisma.bed.findMany({
      select: {
        status: true,
        room: {
          select: {
            floor: {
              select: { pgId: true },
            },
          },
        },
      },
    });

    const pgRoomsCount: Record<string, number> = {};
    const pgBedsCount: Record<string, number> = {};
    const pgOccupiedBedsCount: Record<string, number> = {};

    roomsData.forEach((room) => {
      const pgId = room.floor.pgId;
      pgRoomsCount[pgId] = (pgRoomsCount[pgId] || 0) + 1;
    });

    bedsData.forEach((bed) => {
      const pgId = bed.room.floor.pgId;
      pgBedsCount[pgId] = (pgBedsCount[pgId] || 0) + 1;
      if (bed.status === "OCCUPIED") {
        pgOccupiedBedsCount[pgId] = (pgOccupiedBedsCount[pgId] || 0) + 1;
      }
    });

    const pgDetailsList = pgs.map((pg) => {
      return {
        id: pg.id,
        name: pg.name,
        address: pg.address,
        phone: pg.phone,
        ownerName: pg.owner.name,
        ownerEmail: pg.owner.email,
        ownerPhone: pg.owner.phone || "",
        roomsCount: pgRoomsCount[pg.id] || 0,
        bedsCount: pgBedsCount[pg.id] || 0,
        occupiedBedsCount: pgOccupiedBedsCount[pg.id] || 0,
        activeTenantsCount: pg._count.tenants,
      };
    });

    // 7. System-wide chart data (last 6 months - run concurrently)
    const monthIndices = [5, 4, 3, 2, 1, 0];
    const chartData = await Promise.all(
      monthIndices.map(async (i) => {
        const d = new Date(currentYear, currentMonth - 1 - i, 1);
        const m = d.getMonth() + 1;
        const y = d.getFullYear();
        const monthName = d.toLocaleString("default", { month: "short" });

        const [monthRents, monthExpenses] = await Promise.all([
          prisma.rent.aggregate({
            where: { month: m, year: y },
            _sum: { totalAmount: true },
          }),
          prisma.expense.aggregate({
            where: {
              date: {
                gte: new Date(y, m - 1, 1),
                lte: new Date(y, m, 0),
              },
            },
            _sum: { amount: true },
          }),
        ]);

        return {
          name: monthName,
          revenue: Number(monthRents._sum.totalAmount || 0),
          expense: Number(monthExpenses._sum.amount || 0),
        };
      })
    );

    return NextResponse.json({
      summary: {
        totalPGs,
        activeTenants,
        totalBeds,
        occupiedBeds,
        vacantBeds,
        reservedBeds,
        maintenanceBeds,
        occupancyRate,
        userBreakdown,
        rent: {
          totalInvoiced,
          collected: collectedRent,
          pending: pendingRent,
        },
        expenses: {
          monthly: monthlyExpenses,
        },
        complaints: {
          active: openComplaints,
        },
      },
      pgsList: pgDetailsList,
      chartData,
    });
  } catch (error: any) {
    console.error("Super admin dashboard error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
