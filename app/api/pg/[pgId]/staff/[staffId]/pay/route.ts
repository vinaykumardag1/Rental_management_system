import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const paySalarySchema = z.object({
  amount: z.number().positive("Amount must be a positive number"),
  date: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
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

export async function POST(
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
    const result = paySalarySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map((issue) => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const { amount, date, description } = result.data;

    // Create a new expense entry
    const expense = await prisma.expense.create({
      data: {
        pgId,
        title: `Salary - ${staff.name} (${staff.role})`,
        amount: amount,
        category: "StaffSalary",
        date: date ? new Date(date) : new Date(),
        reference: `Staff ID: ${staffId}`,
        description: description || `Salary payment of Rs. ${amount} to ${staff.name}`,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Salary payment logged successfully as an expense.",
      expense,
    }, { status: 201 });
  } catch (error: any) {
    console.error("Pay staff salary error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
