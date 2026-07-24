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

    if (!userId || !role) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Fetch user properties context
    let targetPgIds: string[] = [];
    let ownedPgs: any[] = [];

    if (pgId === "all") {
      // Landlord wants global consolidated overview
      ownedPgs = await prisma.pG.findMany({
        where: {
          OR: [
            { ownerId: userId },
            { managerId: userId },
            { staff: { some: { userId } } },
          ],
        },
        include: {
          staff: {
            where: { role: "MANAGER" },
          },
        },
      });
      targetPgIds = ownedPgs.map((p) => p.id);
    } else {
      // Specific PG verification
      const pg = await prisma.pG.findFirst({
        where: {
          id: pgId,
          OR: [
            { ownerId: userId },
            { managerId: userId },
            { staff: { some: { userId } } },
          ],
        },
      });

      if (!pg) {
        // Super admin bypass verification
        if (role === "SUPER_ADMIN") {
          const adminPg = await prisma.pG.findUnique({ where: { id: pgId } });
          if (adminPg) {
            targetPgIds = [pgId];
            ownedPgs = [adminPg];
          }
        }
        if (targetPgIds.length === 0) {
          return NextResponse.json({ error: "Access denied" }, { status: 403 });
        }
      } else {
        targetPgIds = [pgId];
        ownedPgs = [pg];
      }
    }

    if (targetPgIds.length === 0) {
      return NextResponse.json({
        beds: { total: 0, occupied: 0, vacant: 0, reserved: 0, cleaning: 0 },
        tenants: { active: 0, pendingApprovals: 0 },
        rent: { totalInvoiced: 0, collected: 0, pending: 0 },
        expenses: { monthly: 0 },
        complaints: { active: 0 },
        visitors: { today: 0 },
        chartData: [],
        properties: [],
        insights: [{ text: "No properties registered yet.", severity: "warning" }],
      });
    }

    // 2. Fetch global data metrics in parallel to optimize speed under 300ms
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();
    const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfMonth = new Date(currentYear, currentMonth, 0);

    const [
      bedsData,
      activeTenants,
      pendingApprovals,
      rentsData,
      expensesData,
      openComplaints,
      visitorsCount,
      managersCount,
    ] = await Promise.all([
      // Beds
      prisma.bed.findMany({
        where: { room: { floor: { pgId: { in: targetPgIds } } } },
        select: { status: true, roomId: true },
      }),
      // Tenants
      prisma.tenant.count({
        where: { pgId: { in: targetPgIds }, status: "ACTIVE" },
      }),
      // Registrations pending approval
      prisma.registration.count({
        where: { pgId: { in: targetPgIds }, status: "PENDING_APPROVAL" },
      }),
      // Current Month Rents
      prisma.rent.findMany({
        where: { pgId: { in: targetPgIds }, month: currentMonth, year: currentYear },
        select: { totalAmount: true, status: true, pgId: true },
      }),
      // Current Month Expenses
      prisma.expense.aggregate({
        where: { pgId: { in: targetPgIds }, date: { gte: startOfMonth, lte: endOfMonth } },
        _sum: { amount: true },
      }),
      // Complaints
      prisma.complaint.count({
        where: { pgId: { in: targetPgIds }, status: { in: ["NEW", "ASSIGNED", "IN_PROGRESS"] } },
      }),
      // Visitors today
      prisma.visitor.count({
        where: {
          pgId: { in: targetPgIds },
          checkIn: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
      }),
      // Unique active managers assigned across properties
      prisma.user.count({
        where: {
          role: "MANAGER",
          OR: [
            { managedPGs: { some: { id: { in: targetPgIds } } } },
            { staffProfile: { pgId: { in: targetPgIds } } },
          ],
        },
      }),
    ]);

    const totalBeds = bedsData.length;
    const occupiedBeds = bedsData.filter((b) => b.status === "OCCUPIED").length;
    const vacantBeds = bedsData.filter((b) => b.status === "VACANT").length;
    const reservedBeds = bedsData.filter((b) => b.status === "RESERVED").length;
    const cleaningBeds = bedsData.filter((b) => b.status === "CLEANING" || b.status === "MAINTENANCE").length;

    const totalInvoiced = rentsData.reduce((sum, r) => sum + Number(r.totalAmount), 0);
    const collectedRent = rentsData.filter((r) => r.status === "PAID").reduce((sum, r) => sum + Number(r.totalAmount), 0);
    const pendingRent = rentsData.filter((r) => r.status === "UNPAID" || r.status === "PARTIAL").reduce((sum, r) => sum + Number(r.totalAmount), 0);
    const monthlyExpenses = expensesData._sum.amount ? Number(expensesData._sum.amount) : 0;
    const profitEstimate = collectedRent - monthlyExpenses;

    // 3. Compile property comparison metrics (Optimized with batch fetch to avoid N+1 queries)
    const [allBedsDb, complaintsCountGrouped] = await Promise.all([
      prisma.bed.findMany({
        where: { room: { floor: { pgId: { in: targetPgIds } } } },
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
      }),
      prisma.complaint.groupBy({
        where: {
          pgId: { in: targetPgIds },
          status: { in: ["NEW", "ASSIGNED", "IN_PROGRESS"] },
        },
        by: ["pgId"],
        _count: true,
      }),
    ]);

    // Construct maps for fast lookup
    const pgBedsMap: Record<string, { total: number; occupied: number; vacant: number }> = {};
    const pgComplaintsMap: Record<string, number> = {};

    targetPgIds.forEach((id) => {
      pgBedsMap[id] = { total: 0, occupied: 0, vacant: 0 };
      pgComplaintsMap[id] = 0;
    });

    allBedsDb.forEach((bed) => {
      const pgId = bed.room.floor.pgId;
      if (!pgBedsMap[pgId]) {
        pgBedsMap[pgId] = { total: 0, occupied: 0, vacant: 0 };
      }
      pgBedsMap[pgId].total++;
      if (bed.status === "OCCUPIED") {
        pgBedsMap[pgId].occupied++;
      } else if (bed.status === "VACANT") {
        pgBedsMap[pgId].vacant++;
      }
    });

    complaintsCountGrouped.forEach((c) => {
      pgComplaintsMap[c.pgId] = c._count;
    });

    const propertiesList = ownedPgs.map((pg) => {
      const pgBeds = pgBedsMap[pg.id] || { total: 0, occupied: 0, vacant: 0 };
      const pgTotalBeds = pgBeds.total;
      const pgOccupied = pgBeds.occupied;
      const pgVacant = pgBeds.vacant;
      const pgOccupancyRate = pgTotalBeds > 0 ? Math.round((pgOccupied / pgTotalBeds) * 100) : 0;

      // Current month rent details for this PG
      const pgRents = rentsData.filter((r) => r.pgId === pg.id);
      const pgInvoiced = pgRents.reduce((sum, r) => sum + Number(r.totalAmount), 0);
      const pgCollected = pgRents.filter((r) => r.status === "PAID").reduce((sum, r) => sum + Number(r.totalAmount), 0);
      const pgPending = pgRents.filter((r) => r.status === "UNPAID" || r.status === "PARTIAL").reduce((sum, r) => sum + Number(r.totalAmount), 0);

      // Active complaints
      const pgComplaints = pgComplaintsMap[pg.id] || 0;

      // Determine property health status and warnings
      let healthStatus = "Healthy";
      let statusColor = "success";
      const pendingRatio = pgInvoiced > 0 ? pgPending / pgInvoiced : 0;

      if (pgTotalBeds === 0) {
        healthStatus = "Pending Setup";
        statusColor = "warning";
      } else if (pgOccupancyRate < 60 && pendingRatio > 0.3) {
        healthStatus = "Critical Attention";
        statusColor = "error";
      } else if (pgOccupancyRate < 60) {
        healthStatus = "Low Occupancy";
        statusColor = "warning";
      } else if (pendingRatio > 0.25) {
        healthStatus = "High Pending Rent";
        statusColor = "error";
      }

      return {
        id: pg.id,
        name: pg.name,
        address: pg.address,
        totalBeds: pgTotalBeds,
        occupied: pgOccupied,
        vacant: pgVacant,
        occupancyRate: pgOccupancyRate,
        invoiced: pgInvoiced,
        collected: pgCollected,
        pending: pgPending,
        complaints: pgComplaints,
        healthStatus,
        statusColor,
      };
    });

    // 4. Generate Smart Business Insights
    const insights = [];
    const lowOccupancyPgs = propertiesList.filter((p) => p.totalBeds > 0 && p.occupancyRate < 60);
    const highUnpaidPgs = propertiesList.filter((p) => p.invoiced > 0 && p.pending / p.invoiced > 0.25);

    if (lowOccupancyPgs.length > 0) {
      insights.push({
        text: `${lowOccupancyPgs.length} property(s) have occupancy levels below 60% (${lowOccupancyPgs.map((p) => p.name).join(", ")}).`,
        severity: "warning",
      });
    }

    if (highUnpaidPgs.length > 0) {
      const highestUnpaid = [...propertiesList].sort((a, b) => b.pending - a.pending)[0];
      if (highestUnpaid && highestUnpaid.pending > 0) {
        insights.push({
          text: `Critical collection alert: ${highestUnpaid.name} has the highest unpaid rent of ₹${highestUnpaid.pending.toLocaleString()}.`,
          severity: "error",
        });
      }
    }

    const overallOccupancy = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
    const overallCollectionRate = totalInvoiced > 0 ? Math.round((collectedRent / totalInvoiced) * 100) : 0;

    if (overallOccupancy > 85) {
      insights.push({
        text: `Portfolio occupancy is healthy at ${overallOccupancy}%. Optimal performance!`,
        severity: "success",
      });
    } else if (overallOccupancy < 70 && totalBeds > 0) {
      insights.push({
        text: `Portfolio occupancy dropped to ${overallOccupancy}%. Consider listing vacancy updates on portals.`,
        severity: "warning",
      });
    }

    if (overallCollectionRate < 75 && totalInvoiced > 0) {
      insights.push({
        text: `Collections rate is currently behind target at ${overallCollectionRate}% of invoiced rents.`,
        severity: "error",
      });
    }

    if (insights.length === 0) {
      insights.push({
        text: "All registered properties are performing within normal parameters.",
        severity: "success",
      });
    }

    // 5. Aggregate monthly income vs expenses charts data for the last 6 months (Optimized to run concurrently)
    const monthIndices = [5, 4, 3, 2, 1, 0];
    const chartData = await Promise.all(
      monthIndices.map(async (i) => {
        const d = new Date(currentYear, currentMonth - 1 - i, 1);
        const m = d.getMonth() + 1;
        const y = d.getFullYear();
        const monthName = d.toLocaleString("default", { month: "short" });

        const [monthRents, monthExpenses] = await Promise.all([
          prisma.rent.aggregate({
            where: { pgId: { in: targetPgIds }, month: m, year: y },
            _sum: { totalAmount: true },
          }),
          prisma.expense.aggregate({
            where: {
              pgId: { in: targetPgIds },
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
          revenue: monthRents._sum.totalAmount ? Number(monthRents._sum.totalAmount) : 0,
          expense: monthExpenses._sum.amount ? Number(monthExpenses._sum.amount) : 0,
        };
      })
    );

    return NextResponse.json({
      beds: {
        total: totalBeds,
        occupied: occupiedBeds,
        vacant: vacantBeds,
        reserved: reservedBeds,
        cleaning: cleaningBeds,
      },
      tenants: {
        active: activeTenants,
        pendingApprovals,
      },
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
      visitors: {
        today: visitorsCount,
      },
      activeManagers: managersCount,
      profitEstimate,
      chartData,
      properties: propertiesList,
      insights,
    });
  } catch (error: unknown) {
    console.error("Fetch dashboard stats error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
