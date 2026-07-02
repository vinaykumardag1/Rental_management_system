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

    // Verify PG access
    if (role !== "SUPER_ADMIN" && role !== "TENANT") {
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
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }
    }

    // 1. Bed status occupancy count
    const beds: Array<{ status: string | null }> = await prisma.bed.findMany({
      where: { room: { floor: { pgId } } },
      select: { status: true },
    });

    const totalBeds = beds.length;
    const occupiedBeds = beds.filter((b) => b.status === "OCCUPIED").length;
    const vacantBeds = beds.filter((b) => b.status === "VACANT").length;
    const reservedBeds = beds.filter((b) => b.status === "RESERVED").length;
    const cleaningBeds = beds.filter((b) => b.status === "CLEANING" || b.status === "MAINTENANCE").length;

    // 2. Tenant counts
    const activeTenants = await prisma.tenant.count({
      where: { pgId, status: "ACTIVE" },
    });

    const pendingApprovals = await prisma.registration.count({
      where: { pgId, status: "PENDING_APPROVAL" },
    });

    // 3. Rent & Payments stats for current month
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const rents: Array<{ totalAmount: { toNumber: () => number }; status: string }> = await prisma.rent.findMany({
      where: { pgId, month: currentMonth, year: currentYear },
      select: {
        totalAmount: true,
        status: true,
      },
    });

    const totalInvoiced = rents.reduce((sum: number, r: { totalAmount: { toNumber: () => number }; status: string }) => sum + r.totalAmount.toNumber(), 0);
    const collectedRent = rents
      .filter((r) => r.status === "PAID")
      .reduce((sum: number, r: { totalAmount: { toNumber: () => number }; status: string }) => sum + r.totalAmount.toNumber(), 0);
    const pendingRent = rents
      .filter((r) => r.status === "UNPAID" || r.status === "PARTIAL")
      .reduce((sum: number, r: { totalAmount: { toNumber: () => number }; status: string }) => sum + r.totalAmount.toNumber(), 0);

    // 4. Expenses for current month
    const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfMonth = new Date(currentYear, currentMonth, 0);

    const monthlyExpensesData = await prisma.expense.aggregate({
      where: {
        pgId,
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
      _sum: {
        amount: true,
      },
    });

    const monthlyExpenses = monthlyExpensesData._sum.amount?.toNumber() || 0;

    // 5. Active complaints
    const openComplaints = await prisma.complaint.count({
      where: {
        pgId,
        status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS"] },
      },
    });

    // 6. Food attendance alerts / visitors today
    const visitorsCount = await prisma.visitor.count({
      where: {
        pgId,
        checkIn: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    });

    // 7. Generate monthly income vs expenses charts data for the last 6 months
    const chartData = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - 1 - i, 1);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      const monthName = d.toLocaleString("default", { month: "short" });

      const monthRents = await prisma.rent.aggregate({
        where: { pgId, month: m, year: y },
        _sum: { totalAmount: true },
      });

      const monthExpenses = await prisma.expense.aggregate({
        where: {
          pgId,
          date: {
            gte: new Date(y, m - 1, 1),
            lte: new Date(y, m, 0),
          },
        },
        _sum: { amount: true },
      });

      chartData.push({
        name: monthName,
        revenue: monthRents._sum.totalAmount?.toNumber() || 0,
        expense: monthExpenses._sum.amount?.toNumber() || 0,
      });
    }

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
      chartData,
    });
  } catch (error: unknown) {
    console.error("Fetch dashboard stats error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
