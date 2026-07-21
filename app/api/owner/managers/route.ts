import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { z } from "zod";

const createManagerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().optional().nullable(),
  assignedPgIds: z.array(z.string()).min(1, "Assign at least one property"),
});

export async function GET(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Landlord or Admin only" }, { status: 403 });
    }

    const isSuperAdmin = role === "SUPER_ADMIN";
    const pgsList = await prisma.pG.findMany({
      where: isSuperAdmin ? {} : { ownerId: userId },
      select: { id: true, name: true, address: true }
    });
    const pgIds = pgsList.map(p => p.id);

    const managers = await prisma.user.findMany({
      where: {
        role: "MANAGER",
        OR: [
          { managedPGs: { some: { id: { in: pgIds } } } },
          { staffProfile: { pgId: { in: pgIds } } }
        ]
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
        managedPGs: {
          select: { id: true, name: true, address: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json({ managers, pgs: pgsList });
  } catch (error) {
    console.error("Fetch managers error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Landlord or Admin only" }, { status: 403 });
    }

    const body = await request.json();
    const result = createManagerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(i => i.message).join(", ") },
        { status: 400 }
      );
    }

    const { name, email, password, phone, assignedPgIds } = result.data;

    // Verify assigned PGs belong to the landlord or exist
    const isSuperAdmin = role === "SUPER_ADMIN";
    const ownedPgsCount = await prisma.pG.count({
      where: {
        id: { in: assignedPgIds },
        ...(isSuperAdmin ? {} : { ownerId: userId })
      }
    });

    if (ownedPgsCount !== assignedPgIds.length) {
      return NextResponse.json({ error: "Access denied to one or more assigned properties" }, { status: 403 });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: "Email already in use" }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newManager = await prisma.$transaction(async (tx) => {
      // 1. Create User with role MANAGER
      const user = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          phone,
          role: "MANAGER",
          status: "ACTIVE",
          isEmailVerified: true
        }
      });

      // 2. Set managerId in target PGs
      await tx.pG.updateMany({
        where: { id: { in: assignedPgIds } },
        data: { managerId: user.id }
      });

      // 3. Create Staff record for the first PG
      if (assignedPgIds.length > 0) {
        await tx.staff.create({
          data: {
            userId: user.id,
            pgId: assignedPgIds[0],
            name,
            phone: phone || "",
            role: "MANAGER",
            salary: 0
          }
        });
      }

      return user;
    });

    return NextResponse.json({
      message: "Manager created and assigned successfully",
      manager: { id: newManager.id, name: newManager.name, email: newManager.email }
    }, { status: 201 });

  } catch (error) {
    console.error("Create manager error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
