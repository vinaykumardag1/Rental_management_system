import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const expenseSchema = z.object({
  title: z.string().min(2, "Title is required"),
  amount: z.number().positive("Amount must be positive"),
  category: z.string().min(2, "Category is required"),
  date: z.string().optional(),
  reference: z.string().optional(),
  description: z.string().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Management access required" }, { status: 403 });
    }

    if (pgId === "all" && role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden: Access denied" }, { status: 403 });
    }

    const expenses = await prisma.expense.findMany({
      where: pgId === "all" ? {} : { pgId },
      include: {
        pg: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(expenses);
  } catch (error: any) {
    console.error("Fetch expenses error:", error);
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
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (pgId === "all") {
      return NextResponse.json({ error: "Cannot create expense in system-wide view. Please select a specific property." }, { status: 400 });
    }

    const body = await request.json();
    const result = expenseSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const { title, amount, category, date, reference, description } = result.data;

    const expense = await prisma.expense.create({
      data: {
        pgId,
        title,
        amount,
        category,
        date: date ? new Date(date) : new Date(),
        reference,
        description,
      },
    });

    return NextResponse.json(expense, { status: 201 });
  } catch (error: any) {
    console.error("Create expense error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
