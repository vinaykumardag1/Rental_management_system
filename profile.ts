import "dotenv/config";
import prisma from "./lib/prisma";

async function profileAdmin() {
  console.log("--- PROFILING ADMIN DASHBOARD QUERIES ---");
  
  let start = Date.now();
  
  // 1. System-wide counts
  const totalPGs = await prisma.pG.count();
  console.log(`1. totalPGs count: ${Date.now() - start}ms (value: ${totalPGs})`);
  start = Date.now();

  const roleCounts = await prisma.user.groupBy({
    by: ["role"],
    _count: true,
  });
  console.log(`2. user role groupBy: ${Date.now() - start}ms`);
  start = Date.now();

  const activeTenants = await prisma.tenant.count({
    where: { status: "ACTIVE" },
  });
  console.log(`3. activeTenants count: ${Date.now() - start}ms (value: ${activeTenants})`);
  start = Date.now();

  // 2. Bed status counts
  const bedCounts = await prisma.bed.groupBy({
    by: ["status"],
    _count: true,
  });
  console.log(`4. bed status groupBy: ${Date.now() - start}ms`);
  start = Date.now();

  // 3. Rent & Payments stats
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
  console.log(`5. rent status groupBy: ${Date.now() - start}ms`);
  start = Date.now();

  // 4. Expenses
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
  console.log(`6. monthlyExpenses: ${Date.now() - start}ms`);
  start = Date.now();

  // 5. Active complaints
  const openComplaints = await prisma.complaint.count({
    where: {
      status: { in: ["NEW", "ASSIGNED", "IN_PROGRESS"] },
    },
  });
  console.log(`7. openComplaints: ${Date.now() - start}ms`);
  start = Date.now();

  // 6. Detailed list of all PGs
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
  console.log(`8. pgs fetch: ${Date.now() - start}ms (value: ${pgs.length} pgs)`);
  start = Date.now();

  const roomsData = await prisma.room.findMany({
    select: {
      floor: {
        select: { pgId: true },
      },
    },
  });
  console.log(`9. roomsData fetch: ${Date.now() - start}ms (value: ${roomsData.length} rooms)`);
  start = Date.now();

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
  console.log(`10. bedsData fetch: ${Date.now() - start}ms (value: ${bedsData.length} beds)`);
  start = Date.now();

  // 7. Last 6 months chart data
  const monthIndices = [5, 4, 3, 2, 1, 0];
  const chartData = await Promise.all(
    monthIndices.map(async (i) => {
      const d = new Date(currentYear, currentMonth - 1 - i, 1);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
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
      return { m, y };
    })
  );
  console.log(`11. chartData query: ${Date.now() - start}ms`);
}

async function profileOwner() {
  console.log("\n--- PROFILING OWNER DASHBOARD QUERIES ---");
  let start = Date.now();

  // Let's assume target pg is 'all' for owner 'owner@stayhub.com'
  const ownerUser = await prisma.user.findUnique({
    where: { email: "owner@stayhub.com" },
  });
  if (!ownerUser) {
    console.log("Owner not found");
    return;
  }

  const ownedPgs = await prisma.pG.findMany({
    where: {
      OR: [
        { ownerId: ownerUser.id },
        { managerId: ownerUser.id },
      ],
    },
  });
  const targetPgIds = ownedPgs.map(p => p.id);
  console.log(`1. ownedPgs fetch: ${Date.now() - start}ms (value: ${targetPgIds.length} pgs)`);
  start = Date.now();

  if (targetPgIds.length === 0) return;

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
    prisma.bed.findMany({
      where: { room: { floor: { pgId: { in: targetPgIds } } } },
      select: { status: true, roomId: true },
    }),
    prisma.tenant.count({
      where: { pgId: { in: targetPgIds }, status: "ACTIVE" },
    }),
    prisma.registration.count({
      where: { pgId: { in: targetPgIds }, status: "PENDING_APPROVAL" },
    }),
    prisma.rent.findMany({
      where: { pgId: { in: targetPgIds }, month: currentMonth, year: currentYear },
      select: { totalAmount: true, status: true, pgId: true },
    }),
    prisma.expense.aggregate({
      where: { pgId: { in: targetPgIds }, date: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
    }),
    prisma.complaint.count({
      where: { pgId: { in: targetPgIds }, status: { in: ["NEW", "ASSIGNED", "IN_PROGRESS"] } },
    }),
    prisma.visitor.count({
      where: {
        pgId: { in: targetPgIds },
        checkIn: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      },
    }),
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

  console.log(`2. Parallel core dashboard metrics: ${Date.now() - start}ms`);
  start = Date.now();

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
  console.log(`3. Parallel properties list beds/complaints metrics: ${Date.now() - start}ms`);
  start = Date.now();

  const monthIndices = [5, 4, 3, 2, 1, 0];
  const chartData = await Promise.all(
    monthIndices.map(async (i) => {
      const d = new Date(currentYear, currentMonth - 1 - i, 1);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();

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
      return { m, y };
    })
  );
  console.log(`4. Parallel 6-month chart data queries: ${Date.now() - start}ms`);
}

async function run() {
  try {
    await profileAdmin();
    await profileOwner();
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

run();
