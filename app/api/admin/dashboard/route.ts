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
    const totalRooms = await prisma.room.count();
    const totalStaff = await prisma.staff.count();
    const totalTenants = await prisma.tenant.count();

    // Total access count (user login logs)
    const totalAccessCount = await prisma.auditLog.count({
      where: { action: "USER_LOGIN" }
    });

    // PGs with complaints
    const complainedPgsData = await prisma.complaint.groupBy({
      by: ["pgId"],
      where: {
        status: { in: ["NEW", "ASSIGNED", "IN_PROGRESS"] }
      },
    });
    const complainedPgsCount = complainedPgsData.length;

    // Get WhatsApp queue stats
    const whatsappQueueStatsData = await prisma.whatsAppMessageLog.groupBy({
      by: ["status"],
      _count: true,
    });
    const whatsappQueueStats = {
      QUEUED: 0,
      SENT: 0,
      FAILED: 0,
    };
    whatsappQueueStatsData.forEach((stat) => {
      if (stat.status in whatsappQueueStats) {
        whatsappQueueStats[stat.status as keyof typeof whatsappQueueStats] = stat._count;
      }
    });
    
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

    const rentAggregates = await prisma.rent.aggregate({
      where: { month: currentMonth, year: currentYear },
      _sum: {
        totalAmount: true,
        totalPaid: true,
        remainingBalance: true,
      },
    });

    const totalInvoiced = Number(rentAggregates._sum.totalAmount || 0);
    const collectedRent = Number(rentAggregates._sum.totalPaid || 0);
    const pendingRent = Number(rentAggregates._sum.remainingBalance || 0);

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
      select: {
        id: true,
        name: true,
        address: true,
        phone: true,
        ownerId: true,
        managerId: true,
        owner: {
          select: {
            name: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Get all login audit logs count grouped by user
    const loginAuditLogs = await prisma.auditLog.groupBy({
      by: ["userId"],
      where: { action: "USER_LOGIN" },
      _count: true,
    });
    const userLoginCounts: Record<string, number> = {};
    loginAuditLogs.forEach((log) => {
      if (log.userId) {
        userLoginCounts[log.userId] = log._count;
      }
    });

    // Get active complaints grouped by PG
    const activeComplaintsData = await prisma.complaint.groupBy({
      by: ["pgId"],
      where: { status: { in: ["NEW", "ASSIGNED", "IN_PROGRESS"] } },
      _count: true,
    });
    const pgActiveComplaints: Record<string, number> = {};
    activeComplaintsData.forEach((item) => {
      pgActiveComplaints[item.pgId] = item._count;
    });

    const pgDetailsList = pgs.map((pg) => {
      const ownerLogins = pg.ownerId ? userLoginCounts[pg.ownerId] || 0 : 0;
      const managerLogins = pg.managerId ? userLoginCounts[pg.managerId] || 0 : 0;
      return {
        id: pg.id,
        name: pg.name,
        address: pg.address,
        phone: pg.phone,
        ownerName: pg.owner.name,
        ownerEmail: pg.owner.email,
        ownerPhone: pg.owner.phone || "",
        accessCount: ownerLogins + managerLogins,
        activeComplaintsCount: pgActiveComplaints[pg.id] || 0,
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
        totalRooms,
        totalStaff,
        totalTenants,
        totalAccessCount,
        complainedPgsCount,
        whatsappQueueStats,
      },
      pgsList: pgDetailsList,
      chartData,
    });
  } catch (error: any) {
    console.error("Super admin dashboard error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
