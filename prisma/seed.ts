import "dotenv/config";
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
  await prisma.complaintTimeline.deleteMany({});
  await prisma.complaintImage.deleteMany({});
  await prisma.complaint.deleteMany({});
  await prisma.complaintCategory.deleteMany({});
  await prisma.qRCode.deleteMany({});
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
  await prisma.electricityBill.deleteMany({});
  await prisma.waterBill.deleteMany({});
  await prisma.maintenanceBill.deleteMany({});
  await prisma.pG.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Hash default passwords
  const salt = await bcrypt.genSalt(10);
  const adminPasswordHash = await bcrypt.hash("Admin@123", salt);
  const ownerPasswordHash = await bcrypt.hash("Owner@123", salt);
  const tenantPasswordHash = await bcrypt.hash("Tenant@123", salt);
  const staffPasswordHash = await bcrypt.hash("Staff@123", salt);

  // 3. Create Super Admin
  const superAdmin = await prisma.user.create({
    data: {
      email: "admin@rentpgms.com",
      name: "RentPGMS Super Admin",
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

  const floor3 = await prisma.floor.create({
    data: { pgId: pg.id, number: 3 },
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

  const room103 = await prisma.room.create({
    data: {
      floorId: floor1.id,
      number: "103",
      type: "Triple Sharing",
      rentAmount: 7000,
      depositAmount: 4000,
      maintenanceAmount: 300,
    },
  });

  // Rooms for Floor 2
  const room201 = await prisma.room.create({
    data: {
      floorId: floor2.id,
      number: "201",
      type: "Single Sharing",
      rentAmount: 12000,
      depositAmount: 8000,
      maintenanceAmount: 500,
    },
  });

  const room202 = await prisma.room.create({
    data: {
      floorId: floor2.id,
      number: "202",
      type: "Double Sharing",
      rentAmount: 8500,
      depositAmount: 5000,
      maintenanceAmount: 300,
    },
  });

  // Rooms for Floor 3
  const room301 = await prisma.room.create({
    data: {
      floorId: floor3.id,
      number: "301",
      type: "Double Sharing",
      rentAmount: 8500,
      depositAmount: 5000,
      maintenanceAmount: 300,
    },
  });

  // Beds for Room 101 (Single Sharing)
  const bed101A = await prisma.bed.create({
    data: { roomId: room101.id, number: "101-A", status: "OCCUPIED" },
  });

  // Beds for Room 102 (Double Sharing)
  const bed102A = await prisma.bed.create({
    data: { roomId: room102.id, number: "102-A", status: "OCCUPIED" },
  });
  const bed102B = await prisma.bed.create({
    data: { roomId: room102.id, number: "102-B", status: "OCCUPIED" },
  });

  // Beds for Room 103 (Triple Sharing)
  const bed103A = await prisma.bed.create({
    data: { roomId: room103.id, number: "103-A", status: "OCCUPIED" },
  });
  const bed103B = await prisma.bed.create({
    data: { roomId: room103.id, number: "103-B", status: "OCCUPIED" },
  });
  const bed103C = await prisma.bed.create({
    data: { roomId: room103.id, number: "103-C", status: "VACANT" },
  });

  // Beds for Room 201 (Single Sharing)
  const bed201A = await prisma.bed.create({
    data: { roomId: room201.id, number: "201-A", status: "OCCUPIED" },
  });

  // Beds for Room 202 (Double Sharing)
  const bed202A = await prisma.bed.create({
    data: { roomId: room202.id, number: "202-A", status: "OCCUPIED" },
  });
  const bed202B = await prisma.bed.create({
    data: { roomId: room202.id, number: "202-B", status: "VACANT" },
  });

  // Beds for Room 301 (Double Sharing)
  const bed301A = await prisma.bed.create({
    data: { roomId: room301.id, number: "301-A", status: "VACANT" },
  });
  const bed301B = await prisma.bed.create({
    data: { roomId: room301.id, number: "301-B", status: "VACANT" },
  });

  // 8. Create Tenants & Users
  // Tenant 1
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

  // Tenant 2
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

  // Tenant 3
  const userTenant3 = await prisma.user.create({
    data: {
      email: "priya@gmail.com",
      name: "Priya Patel",
      passwordHash: tenantPasswordHash,
      role: "TENANT",
      status: "ACTIVE",
      phone: "8887776663",
    },
  });
  const tenant3 = await prisma.tenant.create({
    data: {
      userId: userTenant3.id,
      pgId: pg.id,
      bedId: bed102B.id,
      name: "Priya Patel",
      email: "priya@gmail.com",
      phone: "8887776663",
      fatherName: "J. N. Patel",
      gender: "Female",
      address: "12, Shanti Kunj, Ahmedabad, Gujarat",
      emergencyContact: "9998887773",
      occupation: "UI/UX Designer",
      company: "TCS",
      bloodGroup: "B+",
      joiningDate: new Date("2026-04-15"),
    },
  });

  // Tenant 4
  const userTenant4 = await prisma.user.create({
    data: {
      email: "rohan@gmail.com",
      name: "Rohan Das",
      passwordHash: tenantPasswordHash,
      role: "TENANT",
      status: "ACTIVE",
      phone: "8887776664",
    },
  });
  const tenant4 = await prisma.tenant.create({
    data: {
      userId: userTenant4.id,
      pgId: pg.id,
      bedId: bed103A.id,
      name: "Rohan Das",
      email: "rohan@gmail.com",
      phone: "8887776664",
      fatherName: "P. C. Das",
      gender: "Male",
      address: "23B, Lake View Road, Kolkata, WB",
      emergencyContact: "9998887774",
      occupation: "Student",
      company: "Amity University",
      bloodGroup: "AB+",
      joiningDate: new Date("2026-05-01"),
    },
  });

  // Tenant 5
  const userTenant5 = await prisma.user.create({
    data: {
      email: "sneha@gmail.com",
      name: "Sneha Reddy",
      passwordHash: tenantPasswordHash,
      role: "TENANT",
      status: "ACTIVE",
      phone: "8887776665",
    },
  });
  const tenant5 = await prisma.tenant.create({
    data: {
      userId: userTenant5.id,
      pgId: pg.id,
      bedId: bed103B.id,
      name: "Sneha Reddy",
      email: "sneha@gmail.com",
      phone: "8887776665",
      fatherName: "K. R. Reddy",
      gender: "Female",
      address: "47, Jubilee Hills, Hyderabad, Telangana",
      emergencyContact: "9998887775",
      occupation: "HR Executive",
      company: "Cognizant",
      bloodGroup: "O-",
      joiningDate: new Date("2026-05-15"),
    },
  });

  // Tenant 6
  const userTenant6 = await prisma.user.create({
    data: {
      email: "vikram@gmail.com",
      name: "Vikram Singh",
      passwordHash: tenantPasswordHash,
      role: "TENANT",
      status: "ACTIVE",
      phone: "8887776666",
    },
  });
  const tenant6 = await prisma.tenant.create({
    data: {
      userId: userTenant6.id,
      pgId: pg.id,
      bedId: bed201A.id,
      name: "Vikram Singh",
      email: "vikram@gmail.com",
      phone: "8887776666",
      fatherName: "R. S. Singh",
      gender: "Male",
      address: "88, Vaishali Nagar, Jaipur, Rajasthan",
      emergencyContact: "9998887776",
      occupation: "Project Manager",
      company: "Wipro",
      bloodGroup: "A-",
      joiningDate: new Date("2026-02-10"),
    },
  });

  // Tenant 7
  const userTenant7 = await prisma.user.create({
    data: {
      email: "ananya@gmail.com",
      name: "Ananya Sen",
      passwordHash: tenantPasswordHash,
      role: "TENANT",
      status: "ACTIVE",
      phone: "8887776667",
    },
  });
  const tenant7 = await prisma.tenant.create({
    data: {
      userId: userTenant7.id,
      pgId: pg.id,
      bedId: bed202A.id,
      name: "Ananya Sen",
      email: "ananya@gmail.com",
      phone: "8887776667",
      fatherName: "S. K. Sen",
      gender: "Female",
      address: "H-12, Sector 15, Rohini, Delhi",
      emergencyContact: "9998887777",
      occupation: "Content Writer",
      company: "Freelance",
      bloodGroup: "B-",
      joiningDate: new Date("2026-06-01"),
    },
  });

  // 8.5. Create Documents for Tenants
  await prisma.document.createMany({
    data: [
      { tenantId: tenant1.id, type: "AadhaarFront", url: "/documents/rahul_aadhaar_front.jpg" },
      { tenantId: tenant1.id, type: "AadhaarBack", url: "/documents/rahul_aadhaar_back.jpg" },
      { tenantId: tenant2.id, type: "AadhaarFront", url: "/documents/amit_aadhaar_front.jpg" },
      { tenantId: tenant3.id, type: "PAN", url: "/documents/priya_pan.jpg" },
      { tenantId: tenant4.id, type: "Passport", url: "/documents/rohan_passport.jpg" },
      { tenantId: tenant5.id, type: "Photo", url: "/documents/sneha_photo.jpg" },
    ],
  });

  // 9. Generate Rent Records
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  // 9.1 Tenant 1 (Rahul Sharma) - Paid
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

  const rcpNum1 = "RCP-1-" + Date.now();
  await prisma.payment.create({
    data: {
      tenantId: tenant1.id,
      pgId: pg.id,
      rentId: rentRahul.id,
      amount: 15000,
      method: "UPI",
      referenceId: "TXN_RAHUL_123",
      status: "SUCCESS",
      receiptNumber: rcpNum1,
    },
  });

  await prisma.invoice.create({
    data: {
      rentId: rentRahul.id,
      invoiceNumber: "INV-" + currentYear + String(currentMonth).padStart(2, "0") + "-RAHUL",
      url: `/receipts/${rcpNum1}.pdf`,
    },
  });

  // 9.2 Tenant 2 (Amit Verma) - Unpaid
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

  // 9.3 Tenant 3 (Priya Patel) - Paid
  const rentPriya = await prisma.rent.create({
    data: {
      tenantId: tenant3.id,
      pgId: pg.id,
      bedId: bed102B.id,
      month: currentMonth,
      year: currentYear,
      rentAmount: 8500,
      foodAmount: 2500,
      maintenanceAmount: 300,
      totalAmount: 11300,
      status: "PAID",
      dueDate: new Date(currentYear, currentMonth - 1, 5),
    },
  });

  const rcpNum3 = "RCP-3-" + Date.now();
  await prisma.payment.create({
    data: {
      tenantId: tenant3.id,
      pgId: pg.id,
      rentId: rentPriya.id,
      amount: 11300,
      method: "CASH",
      status: "SUCCESS",
      receiptNumber: rcpNum3,
    },
  });

  await prisma.invoice.create({
    data: {
      rentId: rentPriya.id,
      invoiceNumber: "INV-" + currentYear + String(currentMonth).padStart(2, "0") + "-PRIYA",
      url: `/receipts/${rcpNum3}.pdf`,
    },
  });

  // 9.4 Tenant 4 (Rohan Das) - Partial Payment
  const rentRohan = await prisma.rent.create({
    data: {
      tenantId: tenant4.id,
      pgId: pg.id,
      bedId: bed103A.id,
      month: currentMonth,
      year: currentYear,
      rentAmount: 7000,
      foodAmount: 2500,
      maintenanceAmount: 300,
      totalAmount: 9800,
      status: "PARTIAL",
      dueDate: new Date(currentYear, currentMonth - 1, 5),
    },
  });

  const rcpNum4 = "RCP-4-" + Date.now();
  await prisma.payment.create({
    data: {
      tenantId: tenant4.id,
      pgId: pg.id,
      rentId: rentRohan.id,
      amount: 5000,
      method: "UPI",
      referenceId: "TXN_ROHAN_456",
      status: "SUCCESS",
      receiptNumber: rcpNum4,
    },
  });

  await prisma.invoice.create({
    data: {
      rentId: rentRohan.id,
      invoiceNumber: "INV-" + currentYear + String(currentMonth).padStart(2, "0") + "-ROHAN",
      url: `/receipts/${rcpNum4}.pdf`,
    },
  });

  // 9.5 Tenant 5 (Sneha Reddy) - Paid
  const rentSneha = await prisma.rent.create({
    data: {
      tenantId: tenant5.id,
      pgId: pg.id,
      bedId: bed103B.id,
      month: currentMonth,
      year: currentYear,
      rentAmount: 7000,
      foodAmount: 2500,
      maintenanceAmount: 300,
      totalAmount: 9800,
      status: "PAID",
      dueDate: new Date(currentYear, currentMonth - 1, 5),
    },
  });

  const rcpNum5 = "RCP-5-" + Date.now();
  await prisma.payment.create({
    data: {
      tenantId: tenant5.id,
      pgId: pg.id,
      rentId: rentSneha.id,
      amount: 9800,
      method: "BANK_TRANSFER",
      referenceId: "TXN_SNEHA_789",
      status: "SUCCESS",
      receiptNumber: rcpNum5,
    },
  });

  await prisma.invoice.create({
    data: {
      rentId: rentSneha.id,
      invoiceNumber: "INV-" + currentYear + String(currentMonth).padStart(2, "0") + "-SNEHA",
      url: `/receipts/${rcpNum5}.pdf`,
    },
  });

  // 9.6 Tenant 6 (Vikram Singh) - Unpaid
  await prisma.rent.create({
    data: {
      tenantId: tenant6.id,
      pgId: pg.id,
      bedId: bed201A.id,
      month: currentMonth,
      year: currentYear,
      rentAmount: 12000,
      foodAmount: 2500,
      maintenanceAmount: 500,
      totalAmount: 15000,
      status: "UNPAID",
      dueDate: new Date(currentYear, currentMonth - 1, 5),
    },
  });

  // 9.7 Tenant 7 (Ananya Sen) - Paid
  const rentAnanya = await prisma.rent.create({
    data: {
      tenantId: tenant7.id,
      pgId: pg.id,
      bedId: bed202A.id,
      month: currentMonth,
      year: currentYear,
      rentAmount: 8500,
      foodAmount: 2500,
      maintenanceAmount: 300,
      totalAmount: 11300,
      status: "PAID",
      dueDate: new Date(currentYear, currentMonth - 1, 5),
    },
  });

  const rcpNum7 = "RCP-7-" + Date.now();
  await prisma.payment.create({
    data: {
      tenantId: tenant7.id,
      pgId: pg.id,
      rentId: rentAnanya.id,
      amount: 11300,
      method: "UPI",
      referenceId: "TXN_ANANYA_999",
      status: "SUCCESS",
      receiptNumber: rcpNum7,
    },
  });

  await prisma.invoice.create({
    data: {
      rentId: rentAnanya.id,
      invoiceNumber: "INV-" + currentYear + String(currentMonth).padStart(2, "0") + "-ANANYA",
      url: `/receipts/${rcpNum7}.pdf`,
    },
  });

  // 9.8 Extra Payments (Failed/Pending)
  await prisma.payment.create({
    data: {
      tenantId: tenant2.id,
      pgId: pg.id,
      amount: 11300,
      method: "UPI",
      referenceId: "TXN_AMIT_FAIL",
      status: "FAILED",
      receiptNumber: "RCP-FAIL-" + Date.now(),
    },
  });

  await prisma.payment.create({
    data: {
      tenantId: tenant6.id,
      pgId: pg.id,
      amount: 15000,
      method: "ONLINE",
      referenceId: "TXN_VIKRAM_PEND",
      status: "PENDING",
      receiptNumber: "RCP-PEND-" + Date.now(),
    },
  });

  // 10. Create Notice board posts
  await prisma.notice.createMany({
    data: [
      {
        pgId: pg.id,
        title: "Complimentary Special Dinner on Sunday",
        content: "Dear Residents, there will be a special Punjabi-theme dinner this Sunday starting at 8:00 PM. Dinner attendance is optional but recommended!",
        target: "ALL",
      },
      {
        pgId: pg.id,
        title: "Scheduled WiFi Maintenance Downtime",
        content: "Please note that the primary fiber connection will undergo maintenance on Wednesday from 2:00 AM to 4:00 AM. Backup Wi-Fi will be active in the lounge.",
        target: "ALL",
      },
      {
        pgId: pg.id,
        title: "Monthly Rent Payment Reminder",
        content: "All tenants are requested to pay their monthly rent on or before the 5th of this month to avoid a late fee of ₹500. Ignore if already paid.",
        target: "TENANTS",
      },
      {
        pgId: pg.id,
        title: "Gym & Recreation Room Timings",
        content: "The gym and recreation room hours have been extended. Revised timings are 6:00 AM to 10:00 PM daily. Please maintain cleanliness.",
        target: "ALL",
      },
      {
        pgId: pg.id,
        title: "Fire Safety Drill Scheduled",
        content: "A mandatory fire safety briefing and evac drill will be conducted by security staff on Saturday at 11:00 AM in the open courtyard.",
        target: "ALL",
      },
    ],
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
  await prisma.expense.createMany({
    data: [
      {
        pgId: pg.id,
        title: "Grocery Purchase (Weekly)",
        amount: 4500,
        category: "Groceries",
        date: new Date(),
        description: "Purchased pulses, flour, oil, spices from local wholesaler.",
      },
      {
        pgId: pg.id,
        title: "Water Tanker Refill",
        amount: 1200,
        category: "Water",
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        description: "Emergency water tanker delivery.",
      },
      {
        pgId: pg.id,
        title: "High-Speed Internet Bill",
        amount: 3500,
        category: "Internet",
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        description: "Monthly fiber lease line renewal.",
      },
      {
        pgId: pg.id,
        title: "Electricity Bill (Lobby & Common Area)",
        amount: 18500,
        category: "Electricity",
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        description: "Commercial power bill payment for June.",
      },
      {
        pgId: pg.id,
        title: "Housekeeping & Cleaning Chemical supplies",
        amount: 2400,
        category: "Cleaning",
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        description: "Purchased disinfectants, trash bags, liquid soaps, and mops.",
      },
    ],
  });

  // 13. Create Staff
  const userStaff1 = await prisma.user.create({
    data: {
      email: "ramesh.cook@stayhub.com",
      name: "Ramesh Kumar (Cook)",
      passwordHash: staffPasswordHash,
      role: "STAFF",
      status: "ACTIVE",
      phone: "9876543221",
    },
  });

  const staff1 = await prisma.staff.create({
    data: {
      userId: userStaff1.id,
      pgId: pg.id,
      name: "Ramesh Kumar",
      phone: "9876543221",
      role: "COOK",
      salary: 15000,
      shift: "Day",
      address: "Sec 12, Noida, UP",
      aadhaarNum: "123456789012",
    },
  });

  const userStaff2 = await prisma.user.create({
    data: {
      email: "suresh.cleaner@stayhub.com",
      name: "Suresh Singh (Cleaner)",
      passwordHash: staffPasswordHash,
      role: "STAFF",
      status: "ACTIVE",
      phone: "9876543222",
    },
  });

  const staff2 = await prisma.staff.create({
    data: {
      userId: userStaff2.id,
      pgId: pg.id,
      name: "Suresh Singh",
      phone: "9876543222",
      role: "CLEANER",
      salary: 8000,
      shift: "Day",
      address: "Sec 44, Noida, UP",
      aadhaarNum: "123456789013",
    },
  });

  const staff3 = await prisma.staff.create({
    data: {
      pgId: pg.id,
      name: "Bahadur Thapa",
      phone: "9876543223",
      role: "WATCHMAN",
      salary: 12000,
      shift: "Night",
      address: "Sec 62, Noida, UP",
      aadhaarNum: "123456789014",
    },
  });

  const staff4 = await prisma.staff.create({
    data: {
      pgId: pg.id,
      name: "Kailash Sharma",
      phone: "9876543224",
      role: "ELECTRICIAN",
      salary: 10000,
      shift: "Custom",
      address: "Sec 55, Noida, UP",
      aadhaarNum: "123456789015",
    },
  });

  const staff5 = await prisma.staff.create({
    data: {
      pgId: pg.id,
      name: "Meena Devi",
      phone: "9876543225",
      role: "MAINTENANCE",
      salary: 9000,
      shift: "Day",
      address: "Sec 12, Noida, UP",
      aadhaarNum: "123456789016",
    },
  });

  // 14. Create Suppliers
  const supplier1 = await prisma.supplier.create({
    data: { pgId: pg.id, name: "Krishna Traders", contactPerson: "Krishna Prasad", phone: "9811223344", address: "Gole Market, Noida", email: "krishna.traders@gmail.com" },
  });
  const supplier2 = await prisma.supplier.create({
    data: { pgId: pg.id, name: "AquaPure Water Services", contactPerson: "Vinod Kumar", phone: "9811223345", address: "Sector 19, Noida", email: "aquapure@gmail.com" },
  });
  const supplier3 = await prisma.supplier.create({
    data: { pgId: pg.id, name: "Sharma Electric & Hardware", contactPerson: "O. P. Sharma", phone: "9811223346", address: "Mamura Main Road, Noida", email: "sharma.electric@gmail.com" },
  });
  const supplier4 = await prisma.supplier.create({
    data: { pgId: pg.id, name: "Star Cleaning Solutions", contactPerson: "Sunita Rani", phone: "9811223347", address: "Harola market, Noida", email: "starclean@gmail.com" },
  });
  const supplier5 = await prisma.supplier.create({
    data: { pgId: pg.id, name: "Green Garden Farm Produce", contactPerson: "Ramu Singh", phone: "9811223348", address: "Sabzi Mandi, Noida", email: "greengarden@gmail.com" },
  });

  // 15. Create Inventory
  const inventory1 = await prisma.inventory.create({
    data: { pgId: pg.id, itemName: "Rice Basmati", stock: 50.0, threshold: 10.0, unit: "kg" },
  });
  const inventory2 = await prisma.inventory.create({
    data: { pgId: pg.id, itemName: "Cooking Oil", stock: 30.0, threshold: 5.0, unit: "L" },
  });
  const inventory3 = await prisma.inventory.create({
    data: { pgId: pg.id, itemName: "LED Bulbs 9W", stock: 15.0, threshold: 2.0, unit: "Pack" },
  });
  const inventory4 = await prisma.inventory.create({
    data: { pgId: pg.id, itemName: "Liquid Handwash Refill", stock: 8.0, threshold: 2.0, unit: "Pack" },
  });
  const inventory5 = await prisma.inventory.create({
    data: { pgId: pg.id, itemName: "Toilet Cleaner Bottles", stock: 12.0, threshold: 3.0, unit: "items" },
  });

  // 16. Create Purchases
  await prisma.purchase.createMany({
    data: [
      { pgId: pg.id, itemId: inventory1.id, supplierId: supplier1.id, quantity: 100.0, unitPrice: 60.0, totalPrice: 6000.0, purchaseDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
      { pgId: pg.id, itemId: inventory2.id, supplierId: supplier1.id, quantity: 50.0, unitPrice: 120.0, totalPrice: 6000.0, purchaseDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
      { pgId: pg.id, itemId: inventory3.id, supplierId: supplier3.id, quantity: 20.0, unitPrice: 150.0, totalPrice: 3000.0, purchaseDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
      { pgId: pg.id, itemId: inventory4.id, supplierId: supplier4.id, quantity: 10.0, unitPrice: 200.0, totalPrice: 2000.0, purchaseDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
      { pgId: pg.id, itemId: inventory5.id, supplierId: supplier4.id, quantity: 12.0, unitPrice: 100.0, totalPrice: 1200.0, purchaseDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
    ],
  });

  // 17. Create Visitors
  await prisma.visitor.createMany({
    data: [
      { pgId: pg.id, name: "Rajesh Sharma", phone: "9988112211", purpose: "Personal visit to Rahul", roomNumber: "101", checkIn: new Date(Date.now() - 2 * 3600 * 1000), checkOut: new Date(Date.now() - 30 * 60 * 1000) },
      { pgId: pg.id, name: "Sunita Verma", phone: "9988112212", purpose: "Casual visit to Amit", roomNumber: "102", checkIn: new Date(Date.now() - 4 * 3600 * 1000), checkOut: new Date(Date.now() - 2 * 3600 * 1000) },
      { pgId: pg.id, name: "Anil Kumar", phone: "9988112213", purpose: "Internet/router technician", roomNumber: "Lobby", checkIn: new Date(Date.now() - 24 * 3600 * 1000), checkOut: new Date(Date.now() - 23 * 3600 * 1000) },
      { pgId: pg.id, name: "Delivery Boy (Amazon)", phone: "9988112214", purpose: "Package delivery", roomNumber: "103", checkIn: new Date(Date.now() - 5 * 3600 * 1000), checkOut: new Date(Date.now() - 290 * 60 * 1000) },
      { pgId: pg.id, name: "Dr. Alok Sen", phone: "9988112215", purpose: "Visiting Ananya", roomNumber: "202", checkIn: new Date(Date.now() - 6 * 3600 * 1000), checkOut: null },
    ],
  });

  // 18. Seed Master Complaint Categories
  const categoryNames = [
    "Electricity", "Plumbing", "Water", "Internet", "WiFi", 
    "Furniture", "AC", "Fan", "Door Lock", "Cleaning", 
    "Food", "Housekeeping", "Security", "Noise", "Maintenance", "Others"
  ];

  const categoriesMap: Record<string, string> = {};
  for (const catName of categoryNames) {
    const createdCat = await prisma.complaintCategory.create({
      data: {
        name: catName,
        description: `Issues related to ${catName.toLowerCase()}`,
        isActive: true,
      },
    });
    categoriesMap[catName] = createdCat.id;
  }

  // 18.1 Seed Sample QR Code for PG
  const sampleQrToken = "qr-stayhub-royal-main";
  await prisma.qRCode.create({
    data: {
      propertyId: pg.id,
      token: sampleQrToken,
      building: "Block A",
      floor: "Floor 1",
      roomNumber: "102",
      qrImage: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzAwMCIvPjwvc3ZnPg==",
    },
  });

  // 18.2 Seed Independent Complaints
  const c1 = await prisma.complaint.create({
    data: {
      complaintNumber: "CMP-2026-000001",
      pgId: pg.id,
      building: "Block A",
      floor: "Floor 1",
      roomNumber: "102",
      residentName: "Amit Verma",
      mobileNumber: "8887776662",
      categoryId: categoriesMap["WiFi"],
      categoryName: "WiFi",
      title: "WiFi speed is extremely slow in Room 102",
      description: "The internet connection drops frequently every evening between 8 PM and 11 PM.",
      priority: "HIGH",
      status: "NEW",
      preferredVisitTime: "Evening 7:00 PM - 9:00 PM",
    },
  });
  await prisma.complaintTimeline.create({
    data: {
      complaintId: c1.id,
      action: "Complaint Created",
      remarks: "Public QR code submission by resident",
      createdBy: "Amit Verma",
    },
  });

  const c2 = await prisma.complaint.create({
    data: {
      complaintNumber: "CMP-2026-000002",
      pgId: pg.id,
      building: "Block A",
      floor: "Floor 1",
      roomNumber: "101",
      residentName: "Rahul Sharma",
      mobileNumber: "8887776661",
      categoryId: categoriesMap["Electricity"],
      categoryName: "Electricity",
      title: "Water heater geyser power coil issue",
      description: "Geyser trip switch drops whenever turned on in bathroom.",
      priority: "HIGH",
      status: "RESOLVED",
      assignedTo: "Kailash Sharma (Electrician)",
      resolutionNotes: "Replaced geyser heating coil and circuit breaker.",
      resolvedAt: new Date(),
    },
  });
  await prisma.complaintTimeline.createMany({
    data: [
      { complaintId: c2.id, action: "Complaint Created", remarks: "Filed via Public Portal", createdBy: "Rahul Sharma" },
      { complaintId: c2.id, action: "Assigned to Maintenance Team", remarks: "Allocated to Kailash Sharma (Electrician)", createdBy: "Admin" },
      { complaintId: c2.id, action: "Work Started", remarks: "Inspection underway", createdBy: "Kailash Sharma" },
      { complaintId: c2.id, action: "Marked as Resolved", remarks: "Geyser heating coil replaced successfully", createdBy: "Kailash Sharma" },
    ],
  });

  const c3 = await prisma.complaint.create({
    data: {
      complaintNumber: "CMP-2026-000003",
      pgId: pg.id,
      building: "Block B",
      floor: "Floor 2",
      roomNumber: "201",
      residentName: "Vikram Singh",
      mobileNumber: "8887776666",
      categoryId: categoriesMap["Cleaning"],
      categoryName: "Cleaning",
      title: "Pest control spray required",
      description: "Cockroaches sighted under room wardrobes. Spray treatment required.",
      priority: "MEDIUM",
      status: "IN_PROGRESS",
      assignedTo: "Suresh Singh (Cleaner)",
    },
  });
  await prisma.complaintTimeline.createMany({
    data: [
      { complaintId: c3.id, action: "Complaint Created", remarks: "Created by resident", createdBy: "Vikram Singh" },
      { complaintId: c3.id, action: "Assigned to Staff", remarks: "Suresh assigned for pest spray", createdBy: "Admin" },
      { complaintId: c3.id, action: "Work Started", remarks: "Spray kit acquired", createdBy: "Suresh Singh" },
    ],
  });

  // 19. Create MealAttendance
  await prisma.mealAttendance.createMany({
    data: [
      { tenantId: tenant1.id, date: new Date(), mealType: "BREAKFAST", attending: true },
      { tenantId: tenant2.id, date: new Date(), mealType: "BREAKFAST", attending: false },
      { tenantId: tenant3.id, date: new Date(), mealType: "LUNCH", attending: true },
      { tenantId: tenant4.id, date: new Date(), mealType: "DINNER", attending: true },
      { tenantId: tenant5.id, date: new Date(), mealType: "DINNER", attending: false },
    ],
  });

  // 20. Create Attendance
  await prisma.attendance.createMany({
    data: [
      { pgId: pg.id, type: "TENANT", tenantId: tenant1.id, date: new Date(), status: "PRESENT" },
      { pgId: pg.id, type: "TENANT", tenantId: tenant2.id, date: new Date(), status: "PRESENT" },
      { pgId: pg.id, type: "STAFF", staffId: staff1.id, date: new Date(), status: "PRESENT" },
      { pgId: pg.id, type: "STAFF", staffId: staff2.id, date: new Date(), status: "PRESENT" },
      { pgId: pg.id, type: "STAFF", staffId: staff3.id, date: new Date(), status: "PRESENT" },
    ],
  });

  // 21. Create Notifications
  await prisma.notification.createMany({
    data: [
      { userId: owner.id, title: "New Complaint Logged", message: "Rahul Sharma logged a new WiFi speed issue complaint.", type: "COMPLAINT", isRead: false },
      { userId: userTenant2.id, title: "Rent Due Reminder", message: "Your rent of ₹11,300 is pending for this month.", type: "RENT_PENDING", isRead: false },
      { userId: owner.id, title: "Visitor Checked In", message: "Dr. Alok Sen checked in to visit Ananya Sen.", type: "VISITOR", isRead: false },
      { userId: userTenant1.id, title: "Special Sunday Dinner Notice", message: "A complimentary special dinner has been announced this Sunday.", type: "ALERT", isRead: true },
      { userId: userTenant3.id, title: "Rent Paid Successfully", message: "Thank you! Your payment of ₹11,300 has been verified.", type: "ALERT", isRead: true },
    ],
  });

  // 22. Create Settings
  await prisma.settings.createMany({
    data: [
      { pgId: pg.id, key: "gate_close_time", value: "22:30" },
      { pgId: pg.id, key: "wifi_ssid", value: "StayHub_Royal_WiFi" },
      { pgId: pg.id, key: "breakfast_timings", value: "08:00 AM - 10:00 AM" },
      { pgId: pg.id, key: "laundry_days", value: "Tuesdays & Saturdays" },
      { pgId: pg.id, key: "support_hotline", value: "+91 9988776655" },
    ],
  });

  // 23. Create Utility Bills
  await prisma.electricityBill.create({ data: { pgId: pg.id, billDate: new Date(), amount: 15400, paidStatus: true } });
  await prisma.electricityBill.create({ data: { pgId: pg.id, billDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), amount: 18200, paidStatus: true } });
  await prisma.waterBill.create({ data: { pgId: pg.id, billDate: new Date(), amount: 1800, paidStatus: false } });
  await prisma.waterBill.create({ data: { pgId: pg.id, billDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), amount: 2000, paidStatus: true } });
  await prisma.maintenanceBill.create({ data: { pgId: pg.id, billDate: new Date(), amount: 4500, description: "Elevator repair service", paidStatus: true } });

  // 24. Create Audit & Activity Logs
  await prisma.auditLog.createMany({
    data: [
      { userId: owner.id, action: "USER_LOGIN", details: "PG Owner Vinay Kumar logged in successfully.", ipAddress: "192.168.1.50" },
      { userId: owner.id, action: "ADD_TENANT", details: "Added new tenant Ananya Sen to bed 202-A.", ipAddress: "192.168.1.50" },
      { userId: owner.id, action: "UPDATE_ROOM_RENT", details: "Updated rent of single rooms to 12000.", ipAddress: "192.168.1.50" },
      { userId: userTenant1.id, action: "PAY_RENT", details: "Initiated UPI payment for rent.", ipAddress: "192.168.1.101" },
      { userId: superAdmin.id, action: "SUSPEND_USER", details: "Suspended inactive demo account.", ipAddress: "10.0.0.1" },
    ],
  });

  await prisma.activityLog.createMany({
    data: [
      { userId: owner.id, action: "CREATE_NOTICE", details: "Notice: Complimentary Special Dinner posted." },
      { userId: userTenant2.id, action: "LOG_COMPLAINT", details: "Logged WiFi speed complaint." },
      { userId: owner.id, action: "RECORD_EXPENSE", details: "Recorded expense for monthly electricity bill: 18500." },
      { userId: owner.id, action: "ADD_VISITOR", details: "Visitor Rajesh Sharma checked in." },
      { userId: userTenant5.id, action: "MEAL_DECLINE", details: "Marked absent for Wednesday dinner." },
    ],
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
