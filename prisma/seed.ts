import prisma from "../lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  console.log("Seeding database...");

  // 1. Clean existing records (avoid constraint errors)
  await prisma.activityLog.deleteMany({});
  await prisma.auditLog.deleteMany({});
  await prisma.settings.deleteMany({});
  await prisma.mealAttendance.deleteMany({});
  await prisma.foodMenu.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.notice.deleteMany({});
  await prisma.visitor.deleteMany({});
  await prisma.purchase.deleteMany({});
  await prisma.supplier.deleteMany({});
  await prisma.inventory.deleteMany({});
  await prisma.expense.deleteMany({});
  await prisma.attendance.deleteMany({});
  await prisma.complaintReply.deleteMany({});
  await prisma.complaint.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.invoice.deleteMany({});
  await prisma.rent.deleteMany({});
  await prisma.document.deleteMany({});
  await prisma.tenant.deleteMany({});
  await prisma.bed.deleteMany({});
  await prisma.room.deleteMany({});
  await prisma.floor.deleteMany({});
  await prisma.registration.deleteMany({});
  await prisma.subscription.deleteMany({});
  await prisma.staff.deleteMany({});
  await prisma.pG.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Hash default passwords
  const salt = await bcrypt.genSalt(10);
  const adminPasswordHash = await bcrypt.hash("Admin@123", salt);
  const ownerPasswordHash = await bcrypt.hash("Owner@123", salt);
  const tenantPasswordHash = await bcrypt.hash("Tenant@123", salt);

  // 3. Create Super Admin
  const superAdmin = await prisma.user.create({
    data: {
      email: "admin@stayhub.com",
      name: "StayHub Super Admin",
      passwordHash: adminPasswordHash,
      role: "SUPER_ADMIN",
      status: "ACTIVE",
    },
  });

  // 4. Create PG Owner
  const owner = await prisma.user.create({
    data: {
      email: "owner@stayhub.com",
      name: "Vinay Kumar (PG Owner)",
      passwordHash: ownerPasswordHash,
      role: "PG_OWNER",
      status: "ACTIVE",
      isEmailVerified: true,
      phone: "9876543210",
    },
  });

  // 5. Active Premium Subscription for PG Owner
  await prisma.subscription.create({
    data: {
      userId: owner.id,
      planName: "StayHub Premium Enterprise Plan",
      price: 2999.00,
      status: "ACTIVE",
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 Year subscription
      maxPGs: 10,
      maxTenants: 500,
    },
  });

  // 6. Create PG Property
  const pg = await prisma.pG.create({
    data: {
      name: "StayHub Royal Co-Living PG",
      address: "142, Premium Residency Lane, Sector 62, Noida, UP, 201301",
      phone: "9988776655",
      description: "Enterprise co-living luxury PG with high-speed internet, premium food menu, and biometric verification.",
      foodCharges: 2500,
      electricityRate: 10,
      waterRate: 200,
      maintenanceRate: 300,
      depositAmount: 5000,
      ownerId: owner.id,
    },
  });

  // 7. Create Floors & Rooms & Beds
  const floor1 = await prisma.floor.create({
    data: { pgId: pg.id, number: 1 },
  });

  const floor2 = await prisma.floor.create({
    data: { pgId: pg.id, number: 2 },
  });

  // Rooms for Floor 1
  const room101 = await prisma.room.create({
    data: {
      floorId: floor1.id,
      number: "101",
      type: "Single Sharing",
      rentAmount: 12000,
      depositAmount: 8000,
      maintenanceAmount: 500,
    },
  });

  const room102 = await prisma.room.create({
    data: {
      floorId: floor1.id,
      number: "102",
      type: "Double Sharing",
      rentAmount: 8500,
      depositAmount: 5000,
      maintenanceAmount: 300,
    },
  });

  // Beds
  const bed101A = await prisma.bed.create({
    data: { roomId: room101.id, number: "101-A", status: "OCCUPIED" },
  });

  const bed102A = await prisma.bed.create({
    data: { roomId: room102.id, number: "102-A", status: "OCCUPIED" },
  });

  const bed102B = await prisma.bed.create({
    data: { roomId: room102.id, number: "102-B", status: "VACANT" },
  });

  // 8. Create Tenants & Users
  const userTenant1 = await prisma.user.create({
    data: {
      email: "rahul@gmail.com",
      name: "Rahul Sharma",
      passwordHash: tenantPasswordHash,
      role: "TENANT",
      status: "ACTIVE",
      phone: "8887776661",
    },
  });

  const tenant1 = await prisma.tenant.create({
    data: {
      userId: userTenant1.id,
      pgId: pg.id,
      bedId: bed101A.id,
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      phone: "8887776661",
      fatherName: "M. P. Sharma",
      gender: "Male",
      address: "H.No 45, Civil Lines, Kanpur, UP",
      emergencyContact: "9998887771",
      occupation: "Software Engineer",
      company: "Tech Mahindra",
      bloodGroup: "O+",
      joiningDate: new Date("2026-01-10"),
    },
  });

  const userTenant2 = await prisma.user.create({
    data: {
      email: "amit@gmail.com",
      name: "Amit Verma",
      passwordHash: tenantPasswordHash,
      role: "TENANT",
      status: "ACTIVE",
      phone: "8887776662",
    },
  });

  const tenant2 = await prisma.tenant.create({
    data: {
      userId: userTenant2.id,
      pgId: pg.id,
      bedId: bed102A.id,
      name: "Amit Verma",
      email: "amit@gmail.com",
      phone: "8887776662",
      fatherName: "D. K. Verma",
      gender: "Male",
      address: "56A, Saket Nagar, Indore, MP",
      emergencyContact: "9998887772",
      occupation: "Data Analyst",
      company: "Infosys",
      bloodGroup: "A+",
      joiningDate: new Date("2026-03-01"),
    },
  });

  // 9. Generate Rent Records
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  // Paid rent for Rahul Sharma
  const rentRahul = await prisma.rent.create({
    data: {
      tenantId: tenant1.id,
      pgId: pg.id,
      bedId: bed101A.id,
      month: currentMonth,
      year: currentYear,
      rentAmount: 12000,
      foodAmount: 2500,
      maintenanceAmount: 500,
      totalAmount: 15000,
      status: "PAID",
      dueDate: new Date(currentYear, currentMonth - 1, 5),
    },
  });

  const rcpNum = "RCP-" + Date.now();
  await prisma.payment.create({
    data: {
      tenantId: tenant1.id,
      pgId: pg.id,
      rentId: rentRahul.id,
      amount: 15000,
      method: "UPI",
      referenceId: "TXN1234567890",
      status: "SUCCESS",
      receiptNumber: rcpNum,
    },
  });

  await prisma.invoice.create({
    data: {
      rentId: rentRahul.id,
      invoiceNumber: "INV-" + currentYear + String(currentMonth).padStart(2, "0") + "-RAHUL",
      url: `/receipts/${rcpNum}.pdf`,
    },
  });

  // Unpaid rent for Amit Verma
  await prisma.rent.create({
    data: {
      tenantId: tenant2.id,
      pgId: pg.id,
      bedId: bed102A.id,
      month: currentMonth,
      year: currentYear,
      rentAmount: 8500,
      foodAmount: 2500,
      maintenanceAmount: 300,
      totalAmount: 11300,
      status: "UNPAID",
      dueDate: new Date(currentYear, currentMonth - 1, 5),
    },
  });

  // 10. Create Notice board post
  await prisma.notice.create({
    data: {
      pgId: pg.id,
      title: "Complimentary Special Dinner on Sunday",
      content: "Dear Residents, there will be a special Punjabi-theme dinner this Sunday starting at 8:00 PM. Dinner attendance is optional but recommended!",
      target: "ALL",
    },
  });

  // 11. Create Food Menu
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  for (const day of days) {
    await prisma.foodMenu.create({
      data: {
        pgId: pg.id,
        dayOfWeek: day,
        breakfast: "Aloo Parantha & Tea",
        lunch: "Dal Makhani, Rice, Roti & Salad",
        snacks: "Samosa & Coffee",
        dinner: "Paneer Butter Masala, Mix Veg & Roti",
      },
    });
  }

  // 12. Create Expenses
  await prisma.expense.create({
    data: {
      pgId: pg.id,
      title: "Grocery Purchase (Weekly)",
      amount: 4500,
      category: "Groceries",
      date: new Date(),
      description: "Purchased pulses, flour, oil, spices from local wholesaler.",
    },
  });

  await prisma.expense.create({
    data: {
      pgId: pg.id,
      title: "Water Tanker Refill",
      amount: 1200,
      category: "Water",
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      description: "Emergency water tanker delivery.",
    },
  });

  // 13. Create Complaints
  await prisma.complaint.create({
    data: {
      tenantId: tenant2.id,
      pgId: pg.id,
      title: "WiFi speed is extremely slow",
      description: "The internet in room 102 is disconnected or dropping frequently. Please contact the service provider.",
      category: "Internet",
      status: "OPEN",
    },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
