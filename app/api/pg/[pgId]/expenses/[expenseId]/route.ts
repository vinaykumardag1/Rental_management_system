import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const updateExpenseSchema = z.object({
  title: z.string().min(2, "Title is required"),
  amount: z.number().positive("Amount must be positive"),
  category: z.string().min(2, "Category is required"),
  date: z.string().optional(),
  reference: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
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
      OR: [
        { ownerId: userId },
        { managerId: userId },
      ],
    },
  });

  if (!pg) {
    return { authorized: false, error: "Access denied", status: 403 };
  }

  return { authorized: true, role, userId };
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ pgId: string; expenseId: string }> }
) {
  try {
    const { pgId, expenseId } = await params;
    const access = await checkAccess(request, pgId);
    if (!access.authorized) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const expense = await prisma.expense.findFirst({
      where: {
        id: expenseId,
        ...(access.role !== "SUPER_ADMIN" ? { pgId } : {}),
      },
    });

    if (!expense) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    const body = await request.json();
    const result = updateExpenseSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const { title, amount, category, date, reference, description } = result.data;

    const updatedExpense = await prisma.expense.update({
      where: { id: expenseId },
      data: {
        title,
        amount,
        category,
        date: date ? new Date(date) : expense.date,
        reference,
        description,
      },
    });

    return NextResponse.json(updatedExpense);
  } catch (error: any) {
    console.error("Update expense error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ pgId: string; expenseId: string }> }
) {
  try {
    const { pgId, expenseId } = await params;
    const access = await checkAccess(request, pgId);
    if (!access.authorized) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const expense = await prisma.expense.findFirst({
      where: {
        id: expenseId,
        ...(access.role !== "SUPER_ADMIN" ? { pgId } : {}),
      },
    });

    if (!expense) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    await prisma.expense.delete({
      where: { id: expenseId },
    });

    return NextResponse.json({ message: "Expense deleted successfully" });
  } catch (error: any) {
    console.error("Delete expense error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
