import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const createStaffSchema = z.object({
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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;
    const access = await checkAccess(request, pgId);
    if (!access.authorized) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const staffList = await prisma.staff.findMany({
      where: pgId === "all" ? {} : { pgId },
      select: {
        id: true,
        name: true,
        phone: true,
        role: true,
        salary: true,
        shift: true,
        joiningDate: true,
        address: true,
        aadhaarNum: true,
        documents: true,
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(staffList);
  } catch (error: any) {
    console.error("Fetch staff list error:", error);
    return NextResponse.json({ error: "Failed to fetch staff" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;
    const access = await checkAccess(request, pgId);
    if (!access.authorized) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    if (pgId === "all") {
      return NextResponse.json(
        { error: "Cannot create staff in system-wide view. Please select a specific property." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const result = createStaffSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map((issue) => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const data = result.data;

    const newStaff = await prisma.staff.create({
      data: {
        pgId,
        name: data.name,
        phone: data.phone,
        role: data.role,
        salary: data.salary,
        shift: data.shift || null,
        joiningDate: data.joiningDate ? new Date(data.joiningDate) : new Date(),
        address: data.address || null,
        aadhaarNum: data.aadhaarNum || null,
        documents: data.documents,
      },
    });

    return NextResponse.json(newStaff, { status: 201 });
  } catch (error: any) {
    console.error("Create staff error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
