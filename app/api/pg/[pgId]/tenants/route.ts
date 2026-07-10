import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const approvalSchema = z.object({
  registrationId: z.string().min(1, "Registration ID is required"),
  bedId: z.string().min(1, "Bed ID is required"),
  status: z.enum(["APPROVED", "REJECTED"]).default("APPROVED"),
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

    // Verify access
    if (role !== "SUPER_ADMIN") {
      if (pgId === "all") {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }
      const pg = await prisma.pG.findFirst({
        where: {
          id: pgId,
          OR: [
            { ownerId: userId },
            { managerId: userId },
            { staff: { some: { userId: userId } } },
          ],
        },
      });

      if (!pg) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }
    }

    const tenants = await prisma.tenant.findMany({
      where: pgId === "all" ? {} : { pgId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            status: true,
          },
        },
        bed: {
          include: {
            room: {
              include: {
                floor: true,
              },
            },
          },
        },
        documents: true,
        pg: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { joiningDate: "desc" },
    });

    return NextResponse.json(tenants);
  } catch (error: any) {
    console.error("Fetch tenants error:", error);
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
      return NextResponse.json({ error: "Cannot approve registration in system-wide view. Please select a specific property." }, { status: 400 });
    }

    const body = await request.json();
    const result = approvalSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const { registrationId, bedId, status } = result.data;

    // Retrieve registration details
    const registration = await prisma.registration.findUnique({
      where: { id: registrationId },
    });

    if (!registration || registration.pgId !== pgId) {
      return NextResponse.json({ error: "Registration record not found for this PG" }, { status: 404 });
    }

    if (registration.status !== "PENDING_APPROVAL") {
      return NextResponse.json({ error: "This registration has already been processed" }, { status: 400 });
    }

    if (status === "REJECTED") {
      await prisma.registration.update({
        where: { id: registrationId },
        data: { status: "REJECTED" },
      });
      return NextResponse.json({ message: "Registration rejected successfully" });
    }

    // Check if bed is vacant
    const bed = await prisma.bed.findUnique({
      where: { id: bedId },
      include: { room: true },
    });

    if (!bed || bed.status !== "VACANT") {
      return NextResponse.json({ error: "The selected bed is occupied or unavailable" }, { status: 400 });
    }

    const pg = await prisma.pG.findUnique({
      where: { id: pgId },
    });

    if (!pg) {
      return NextResponse.json({ error: "PG property not found" }, { status: 404 });
    }

    const tenantDetails = registration.tenantDetails as any;
    const docDetails = registration.documents as any;

    if (!tenantDetails.email || !tenantDetails.phone || !tenantDetails.name) {
      return NextResponse.json({ error: "Incomplete details in registration form" }, { status: 400 });
    }

    // Create User credentials for Tenant
    let user = await prisma.user.findUnique({
      where: { email: tenantDetails.email },
    });

    if (!user) {
      // Set default password as phone number or random string
      const defaultPassword = tenantDetails.phone.substring(0, 6) + "@StayHub";
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(defaultPassword, salt);

      user = await prisma.user.create({
        data: {
          email: tenantDetails.email,
          name: tenantDetails.name,
          passwordHash,
          phone: tenantDetails.phone,
          role: "TENANT",
          status: "ACTIVE",
        },
      });
    } else {
      // Update role if user already exists
      await prisma.user.update({
        where: { id: user.id },
        data: { role: "TENANT", status: "ACTIVE" },
      });
    }

    // Create Tenant Profile
    const newTenant = await prisma.tenant.create({
      data: {
        userId: user.id,
        pgId,
        bedId,
        name: tenantDetails.name,
        email: tenantDetails.email,
        phone: tenantDetails.phone,
        fatherName: tenantDetails.fatherName,
        dob: tenantDetails.dob ? new Date(tenantDetails.dob) : null,
        gender: tenantDetails.gender,
        address: tenantDetails.address,
        emergencyContact: tenantDetails.emergencyContact,
        occupation: tenantDetails.occupation,
        company: tenantDetails.company,
        bloodGroup: tenantDetails.bloodGroup,
        vehicleNum: tenantDetails.vehicleNum,
        aadhaarNum: tenantDetails.aadhaarNum,
        panNum: tenantDetails.panNum,
        passportNum: tenantDetails.passportNum,
        joiningDate: tenantDetails.joiningDate ? new Date(tenantDetails.joiningDate) : new Date(),
        status: "ACTIVE",
      },
    });

    // Allocate Bed & mark Occupied
    await prisma.bed.update({
      where: { id: bedId },
      data: { status: "OCCUPIED" },
    });

    // Map documents to Document database records
    if (docDetails && Object.keys(docDetails).length > 0) {
      const docCreatePromises = [];
      for (const [key, value] of Object.entries(docDetails)) {
        if (value && typeof value === "string") {
          docCreatePromises.push(
            prisma.document.create({
              data: {
                tenantId: newTenant.id,
                type: key,
                url: value,
              },
            })
          );
        }
      }
      if (docCreatePromises.length > 0) {
        await Promise.all(docCreatePromises);
      }
    }

    // Mark registration approved
    await prisma.registration.update({
      where: { id: registrationId },
      data: { status: "APPROVED" },
    });

    // Create initial rent record for this month
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1; // 1-indexed
    const currentYear = currentDate.getFullYear();

    await prisma.rent.create({
      data: {
        tenantId: newTenant.id,
        pgId,
        bedId,
        month: currentMonth,
        year: currentYear,
        rentAmount: bed.room.rentAmount,
        foodAmount: pg.foodCharges,
        maintenanceAmount: bed.room.maintenanceAmount,
        totalAmount: bed.room.rentAmount.toNumber() + pg.foodCharges.toNumber() + bed.room.maintenanceAmount.toNumber(),
        status: "UNPAID",
        dueDate: new Date(currentYear, currentMonth - 1, 10), // Due by 10th of this month
      },
    });

    return NextResponse.json({
      message: "Registration approved. Tenant profile created and bed allocated.",
      tenant: newTenant,
    }, { status: 201 });
  } catch (error: any) {
    console.error("Approve registration error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
