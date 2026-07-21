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

    // 2. Bed status counts system-wide
    const beds = await prisma.bed.findMany({
      select: { status: true },
    });

    const totalBeds = beds.length;
    const occupiedBeds = beds.filter((b) => b.status === "OCCUPIED").length;
    const vacantBeds = beds.filter((b) => b.status === "VACANT").length;
    const reservedBeds = beds.filter((b) => b.status === "RESERVED").length;
    const maintenanceBeds = beds.filter((b) => b.status === "MAINTENANCE" || b.status === "CLEANING").length;
    const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    // 3. Rent & Payments stats for current month system-wide
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const rents = await prisma.rent.findMany({
      where: { month: currentMonth, year: currentYear },
      select: {
        totalAmount: true,
        status: true,
      },
    });

    const totalInvoiced = rents.reduce((sum, r) => sum + Number(r.totalAmount), 0);
    const collectedRent = rents
      .filter((r) => r.status === "PAID")
      .reduce((sum, r) => sum + Number(r.totalAmount), 0);
    const pendingRent = rents
      .filter((r) => r.status === "UNPAID" || r.status === "PARTIAL")
      .reduce((sum, r) => sum + Number(r.totalAmount), 0);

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

    // 6. Detailed list of all PGs with metrics
    const pgs = await prisma.pG.findMany({
      include: {
        owner: {
          select: {
            name: true,
            email: true,
            phone: true,
          },
        },
        tenants: {
          where: { status: "ACTIVE" },
          select: { id: true },
        },
        floors: {
          include: {
            rooms: {
              include: {
                beds: {
                  select: { status: true },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const pgDetailsList = pgs.map((pg) => {
      let pgRoomsCount = 0;
      let pgBedsCount = 0;
      let pgOccupiedBedsCount = 0;

      pg.floors.forEach((floor) => {
        floor.rooms.forEach((room) => {
          pgRoomsCount++;
          room.beds.forEach((bed) => {
            pgBedsCount++;
            if (bed.status === "OCCUPIED") {
              pgOccupiedBedsCount++;
            }
          });
        });
      });

      return {
        id: pg.id,
        name: pg.name,
        address: pg.address,
        phone: pg.phone,
        ownerName: pg.owner.name,
        ownerEmail: pg.owner.email,
        ownerPhone: pg.owner.phone || "",
        roomsCount: pgRoomsCount,
        bedsCount: pgBedsCount,
        occupiedBedsCount: pgOccupiedBedsCount,
        activeTenantsCount: pg.tenants.length,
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
