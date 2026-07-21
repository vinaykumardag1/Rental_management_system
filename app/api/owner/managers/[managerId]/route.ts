import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const updateManagerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email format"),
  phone: z.string().optional().nullable(),
  assignedPgIds: z.array(z.string()).min(1, "Assign at least one property"),
});

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ managerId: string }> }
) {
  try {
    const { managerId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Landlord or Admin only" }, { status: 403 });
    }

    const body = await request.json();
    const result = updateManagerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(i => i.message).join(", ") },
        { status: 400 }
      );
    }

    const { name, email, phone, assignedPgIds } = result.data;

    // Verify all assigned PGs belong to the landlord or exist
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

    // Verify manager exists and is a MANAGER
    const manager = await prisma.user.findFirst({
      where: { id: managerId, role: "MANAGER" }
    });

    if (!manager) {
      return NextResponse.json({ error: "Manager not found" }, { status: 404 });
    }

    // Check email uniqueness if changed
    if (email !== manager.email) {
      const emailConflict = await prisma.user.findFirst({
        where: { email, NOT: { id: managerId } }
      });
      if (emailConflict) {
        return NextResponse.json({ error: "Email already in use by another user" }, { status: 400 });
      }
    }

    // Update in database transaction
    await prisma.$transaction(async (tx) => {
      // 1. Update User Profile
      await tx.user.update({
        where: { id: managerId },
        data: {
          name,
          email,
          phone,
        }
      });

      // 2. Fetch PGs currently managed by this manager that are owned by the landlord
      const landlordPgs = await tx.pG.findMany({
        where: { ownerId: userId },
        select: { id: true }
      });
      const landlordPgIds = landlordPgs.map(p => p.id);

      // 3. Clear managerId from all landlord PGs that were assigned to him but are not in the new list
      await tx.pG.updateMany({
        where: {
          id: { in: landlordPgIds },
          managerId: managerId,
          NOT: { id: { in: assignedPgIds } }
        },
        data: { managerId: null }
      });

      // 4. Set managerId for the new assigned PGs
      await tx.pG.updateMany({
        where: { id: { in: assignedPgIds } },
        data: { managerId: managerId }
      });

      // 5. Update their Staff entry to the first assigned PG
      const existingStaff = await tx.staff.findFirst({
        where: { userId: managerId }
      });

      if (existingStaff) {
        await tx.staff.update({
          where: { id: existingStaff.id },
          data: {
            name,
            phone: phone || "",
            pgId: assignedPgIds[0]
          }
        });
      } else {
        await tx.staff.create({
          data: {
            userId: managerId,
            pgId: assignedPgIds[0],
            name,
            phone: phone || "",
            role: "MANAGER",
            salary: 0
          }
        });
      }
    });

    return NextResponse.json({ message: "Manager profile and properties updated successfully" });

  } catch (error) {
    console.error("Update manager error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ managerId: string }> }
) {
  try {
    const { managerId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Landlord or Admin only" }, { status: 403 });
    }

    // Verify manager exists and is managed under this landlord's PGs
    const isSuperAdmin = role === "SUPER_ADMIN";
    const landlordPgs = await prisma.pG.findMany({
      where: isSuperAdmin ? {} : { ownerId: userId },
      select: { id: true }
    });
    const landlordPgIds = landlordPgs.map(p => p.id);

    const manager = await prisma.user.findFirst({
      where: {
        id: managerId,
        role: "MANAGER",
        OR: [
          { managedPGs: { some: { id: { in: landlordPgIds } } } },
          { staffProfile: { pgId: { in: landlordPgIds } } }
        ]
      }
    });

    if (!manager) {
      return NextResponse.json({ error: "Manager not found or access denied" }, { status: 404 });
    }

    // Delete transactionally
    await prisma.$transaction(async (tx) => {
      // 1. Remove managerId from all PGs
      await tx.pG.updateMany({
        where: { managerId: managerId },
        data: { managerId: null }
      });

      // 2. Delete Staff entry
      await tx.staff.deleteMany({
        where: { userId: managerId }
      });

      // 3. Delete User account
      await tx.user.delete({
        where: { id: managerId }
      });
    });

    return NextResponse.json({ message: "Manager account and associations deleted successfully" });

  } catch (error) {
    console.error("Delete manager error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
