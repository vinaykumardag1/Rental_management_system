import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { z } from "zod";

const updateAccountSchema = z.object({
  // Owner Info
  ownerName: z.string().min(2, "Owner name must be at least 2 characters"),
  ownerEmail: z.string().email("Invalid email format"),
  ownerPassword: z.string().min(6, "Password must be at least 6 characters").optional().nullable(),
  ownerPhone: z.string().optional().nullable(),
  
  // Subscription Settings
  maxPGs: z.number().int().positive().default(2),
  maxTenants: z.number().int().positive().default(100),
  
  // PG Info
  pgId: z.string().min(1, "PG ID is required"),
  pgName: z.string().min(2, "PG Name must be at least 2 characters"),
  pgAddress: z.string().min(5, "Address must be at least 5 characters"),
  pgPhone: z.string().min(10, "Phone number must be at least 10 characters"),
  pgDescription: z.string().optional().nullable(),
  foodCharges: z.number().default(0),
  electricityRate: z.number().default(0),
  waterRate: z.number().default(0),
  maintenanceRate: z.number().default(0),
  depositAmount: z.number().default(0),
  
  // SMTP Settings
  smtpHost: z.string().optional().nullable(),
  smtpPort: z.string().optional().nullable(),
  smtpUser: z.string().optional().nullable(),
  smtpPass: z.string().optional().nullable(),
  smtpFrom: z.string().optional().nullable(),
  allowedFeatures: z.array(z.string()).default(["WHATSAPP", "STAFF_MANAGEMENT"]),
});

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ ownerId: string }> }
) {
  try {
    const { ownerId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden: Super Admin only" }, { status: 403 });
    }

    const body = await request.json();
    const result = updateAccountSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const data = result.data;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: ownerId },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "PG Owner not found" }, { status: 404 });
    }

    // Check email uniqueness if email has changed
    if (data.ownerEmail !== existingUser.email) {
      const emailConflict = await prisma.user.findUnique({
        where: { email: data.ownerEmail },
      });
      if (emailConflict) {
        return NextResponse.json({ error: "Email address is already in use by another user" }, { status: 400 });
      }
    }

    // Process optional password hashing
    let passwordHash = undefined;
    if (data.ownerPassword && data.ownerPassword.trim() !== "") {
      const salt = await bcrypt.genSalt(10);
      passwordHash = await bcrypt.hash(data.ownerPassword, salt);
    }

    // Execute the updates inside a database transaction
    await prisma.$transaction(async (tx) => {
      // 1. Update User Details
      await tx.user.update({
        where: { id: ownerId },
        data: {
          name: data.ownerName,
          email: data.ownerEmail,
          phone: data.ownerPhone,
          ...(passwordHash && { passwordHash }),
        },
      });

      // 2. Update Subscription Limits (or create if missing)
      const existingSub = await tx.subscription.findFirst({
        where: { userId: ownerId, status: "ACTIVE" },
      });

      if (existingSub) {
        await tx.subscription.update({
          where: { id: existingSub.id },
          data: {
            maxPGs: data.maxPGs,
            maxTenants: data.maxTenants,
          },
        });
      } else {
        await tx.subscription.create({
          data: {
            userId: ownerId,
            planName: "StayHub Custom Enterprise Plan",
            price: 0.00,
            status: "ACTIVE",
            startDate: new Date(),
            endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
            maxPGs: data.maxPGs,
            maxTenants: data.maxTenants,
          },
        });
      }

      // 3. Update the specific PG Property details
      await tx.pG.update({
        where: { id: data.pgId, ownerId },
        data: {
          name: data.pgName,
          address: data.pgAddress,
          phone: data.pgPhone,
          description: data.pgDescription,
          foodCharges: data.foodCharges,
          electricityRate: data.electricityRate,
          waterRate: data.waterRate,
          maintenanceRate: data.maintenanceRate,
          depositAmount: data.depositAmount,
          allowedFeatures: data.allowedFeatures,
        },
      });

      // 4. Update, Upsert or Delete SMTP configuration settings
      const smtpKeys = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "SMTP_FROM"];
      if (data.smtpHost && data.smtpHost.trim() !== "") {
        const smtpUpserts = [
          { key: "SMTP_HOST", value: data.smtpHost },
          { key: "SMTP_PORT", value: data.smtpPort || "587" },
          { key: "SMTP_USER", value: data.smtpUser || "" },
          { key: "SMTP_PASS", value: data.smtpPass || "" },
          { key: "SMTP_FROM", value: data.smtpFrom || "" },
        ];

        for (const item of smtpUpserts) {
          await tx.settings.upsert({
            where: {
              pgId_key: {
                pgId: data.pgId,
                key: item.key,
              },
            },
            update: { value: item.value },
            create: {
              pgId: data.pgId,
              key: item.key,
              value: item.value,
            },
          });
        }
      } else {
        // Clear SMTP settings for this PG if host is removed
        await tx.settings.deleteMany({
          where: {
            pgId: data.pgId,
            key: { in: smtpKeys },
          },
        });
      }
    });

    return NextResponse.json({ message: "PG Owner and property details updated successfully" });
  } catch (error: any) {
    console.error("Update PG account error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ ownerId: string }> }
) {
  try {
    const { ownerId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden: Super Admin only" }, { status: 403 });
    }

    // Verify user exists and is a PG_OWNER
    const userToDelete = await prisma.user.findUnique({
      where: { id: ownerId },
      include: { ownedPGs: true },
    });

    if (!userToDelete) {
      return NextResponse.json({ error: "PG Owner not found" }, { status: 404 });
    }

    if (userToDelete.role !== "PG_OWNER") {
      return NextResponse.json({ error: "User is not a PG Owner" }, { status: 400 });
    }

    // Execute delete logic inside a transaction
    await prisma.$transaction(async (tx) => {
      // 1. Delete all properties owned by this user (which will cascade delete rooms, beds, tenants, staff, settings, etc.)
      const pgIds = userToDelete.ownedPGs.map((pg) => pg.id);
      
      if (pgIds.length > 0) {
        await tx.pG.deleteMany({
          where: { id: { in: pgIds } },
        });
      }

      // 2. Delete subscriptions
      await tx.subscription.deleteMany({
        where: { userId: ownerId },
      });

      // 3. Finally delete the User record
      await tx.user.delete({
        where: { id: ownerId },
      });
    });

    return NextResponse.json({ message: "PG Owner and all associated properties deleted successfully" });
  } catch (error: any) {
    console.error("Delete PG account error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ ownerId: string }> }
) {
  try {
    const { ownerId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden: Super Admin only" }, { status: 403 });
    }

    const body = await request.json();
    const { status } = body;

    if (!status || (status !== "ACTIVE" && status !== "SUSPENDED")) {
      return NextResponse.json({ error: "Invalid status value. Must be ACTIVE or SUSPENDED." }, { status: 400 });
    }

    // Verify user exists and is a PG_OWNER
    const userToUpdate = await prisma.user.findUnique({
      where: { id: ownerId },
    });

    if (!userToUpdate) {
      return NextResponse.json({ error: "PG Owner not found" }, { status: 404 });
    }

    if (userToUpdate.role !== "PG_OWNER") {
      return NextResponse.json({ error: "User is not a PG Owner" }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: ownerId },
      data: { status },
    });

    return NextResponse.json({
      message: `PG Owner account ${status === "ACTIVE" ? "activated" : "suspended"} successfully`,
      status: updatedUser.status,
    });
  } catch (error: any) {
    console.error("Patch PG account status error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
