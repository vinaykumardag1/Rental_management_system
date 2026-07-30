import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const updateStaffSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(1, "Phone is required"),
  role: z.enum([
    "COOK",
    "CLEANER",
    "WATCHMAN",
    "ELECTRICIAN",
    "MANAGER",
    "MAINTENANCE",
    "PLUMBER",
    "WIFI",
    "WATER",
    "OTHER",
  ]),
  salary: z.number().nonnegative("Salary cannot be negative"),
  shift: z.string().optional().nullable(),
  joiningDate: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  aadhaarNum: z.string().optional().nullable(),
  documents: z.array(z.string()).default([]),
});

async function checkAccess(request: Request, pgId: string) {
  const userId = request.headers.get("x-user-id");
  const role = request.headers.get("x-user-role");

  if (!userId || !role) {
    return { authorized: false, error: "Unauthorized", status: 401 };
  }

  if (role === "SUPER_ADMIN") {
    return { authorized: true, role, userId };
  }

  if (pgId === "all") {
    return { authorized: false, error: "Access denied", status: 403 };
  }

  // Check if owner or manager
  const pg = await prisma.pG.findFirst({
    where: {
      id: pgId,
      OR: [{ ownerId: userId }, { managerId: userId }],
    },
  });

  if (!pg) {
    return { authorized: false, error: "Access denied or PG not found", status: 403 };
  }

  if (!pg.allowedFeatures.includes("STAFF_MANAGEMENT")) {
    return { authorized: false, error: "Staff Management feature is disabled for this property", status: 403 };
  }

  return { authorized: true, role, userId };
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ pgId: string; staffId: string }> }
) {
  try {
    const { pgId, staffId } = await params;
    const access = await checkAccess(request, pgId);
    if (!access.authorized) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const staff = await prisma.staff.findFirst({
      where: {
        id: staffId,
        ...(access.role !== "SUPER_ADMIN" ? { pgId } : {}),
      },
    });

    if (!staff) {
      return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
    }

    const body = await request.json();
    const result = updateStaffSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map((issue) => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const data = result.data;

    const updatedStaff = await prisma.staff.update({
      where: { id: staffId },
      data: {
        name: data.name,
        phone: data.phone,
        role: data.role,
        salary: data.salary,
        shift: data.shift || null,
        joiningDate: data.joiningDate ? new Date(data.joiningDate) : staff.joiningDate,
        address: data.address || null,
        aadhaarNum: data.aadhaarNum || null,
        documents: data.documents,
      },
    });

    return NextResponse.json(updatedStaff);
  } catch (error: any) {
    console.error("Update staff error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ pgId: string; staffId: string }> }
) {
  try {
    const { pgId, staffId } = await params;
    const access = await checkAccess(request, pgId);
    if (!access.authorized) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const staff = await prisma.staff.findFirst({
      where: {
        id: staffId,
        ...(access.role !== "SUPER_ADMIN" ? { pgId } : {}),
      },
    });

    if (!staff) {
      return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
    }

    // Delete staff (cascades or cleans up constraints, staff attendance will cascade since it references staff)
    await prisma.staff.delete({
      where: { id: staffId },
    });

    return NextResponse.json({ message: "Staff member deleted successfully" });
  } catch (error: any) {
    console.error("Delete staff error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
