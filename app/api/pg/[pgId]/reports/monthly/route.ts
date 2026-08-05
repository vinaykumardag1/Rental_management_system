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

    // Fetch property context
    const pg = await prisma.pG.findUnique({
      where: { id: pgId },
      include: {
        owner: { select: { name: true, email: true, phone: true } },
        floors: { include: { rooms: { include: { beds: true } } } },
      },
    });

    if (!pg) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    // Compute total rooms and beds
    let totalRooms = 0;
    let totalBeds = 0;
    pg.floors.forEach((f) => {
      totalRooms += f.rooms.length;
      f.rooms.forEach((r) => {
        totalBeds += r.beds.length;
      });
    });

    // Fetch active tenants count
    const activeTenantsCount = await prisma.tenant.count({
      where: { pgId, status: "ACTIVE" },
    });

    // Fetch monthly rent ledger records
    const rents = await prisma.rent.findMany({
      where: { pgId, month, year },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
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
      },
    });

    // Calculate revenue totals
    let totalRentBilled = 0;
    let totalRentCollected = 0;
    let unpaidRentCount = 0;

    rents.forEach((r) => {
      const billed = Number(r.totalAmount || 0);
      const paid = Number(r.totalPaid || 0);
      totalRentBilled += billed;
      totalRentCollected += paid;
      if (r.status !== "PAID") unpaidRentCount++;
    });

    // Date bounds for monthly expenses
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    // Fetch expenses for the month
    const expenses = await prisma.expense.findMany({
      where: {
        pgId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: "desc" },
    });

    // Aggregate total expenses & category breakdowns
    let totalExpenses = 0;
    const categoryTotals: Record<string, number> = {};

    expenses.forEach((exp) => {
      const amt = Number(exp.amount || 0);
      totalExpenses += amt;
      const cat = exp.category || "General";
      categoryTotals[cat] = (categoryTotals[cat] || 0) + amt;
    });

    // Calculate average expense per tenant and per room
    const effectiveTenantCount = activeTenantsCount > 0 ? activeTenantsCount : 1;
    const effectiveRoomCount = totalRooms > 0 ? totalRooms : 1;

    const avgExpensePerTenant = Math.round((totalExpenses / effectiveTenantCount) * 100) / 100;
    const avgExpensePerRoom = Math.round((totalExpenses / effectiveRoomCount) * 100) / 100;
    const netProfit = totalRentCollected - totalExpenses;
    const profitMargin = totalRentCollected > 0 ? Math.round((netProfit / totalRentCollected) * 100) : 0;

    return NextResponse.json({
      property: {
        id: pg.id,
        name: pg.name,
        address: pg.address,
        phone: pg.phone,
        ownerName: pg.owner.name,
      },
      period: {
        month,
        year,
        monthName: new Date(year, month - 1, 1).toLocaleString("default", { month: "long" }),
      },
      capacity: {
        totalRooms,
        totalBeds,
        activeTenants: activeTenantsCount,
      },
      financialSummary: {
        totalRentBilled,
        totalRentCollected,
        unpaidRentCount,
        totalExpenses,
        netProfit,
        profitMargin,
        avgExpensePerTenant,
        avgExpensePerRoom,
      },
      categoryBreakdown: categoryTotals,
      expenses,
      rents,
    });
  } catch (error: any) {
    console.error("Fetch monthly report error:", error);
    return NextResponse.json({ error: "Failed to generate monthly report" }, { status: 500 });
  }
}
