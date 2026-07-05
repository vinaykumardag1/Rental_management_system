import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const validCategories = [
  "Electricity",
  "Water",
  "Gas",
  "Groceries",
  "Vegetables",
  "Milk",
  "Internet",
  "StaffSalary",
  "Maintenance",
  "Cleaning",
  "Furniture",
  "Repair",
  "Medicine",
  "Transport",
  "Others",
];

const importExpenseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  amount: z.number().positive("Amount must be positive"),
  category: z.string().min(1, "Category is required"),
  date: z.string().optional(),
  reference: z.string().optional(),
  description: z.string().optional(),
});

const importPayloadSchema = z.array(importExpenseSchema);

export async function POST(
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

    // Verify PG belongs to this Owner/Manager (or is Super Admin)
    if (role !== "SUPER_ADMIN") {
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
        return NextResponse.json({ error: "PG property not found or unauthorized" }, { status: 404 });
      }
    }

    const body = await request.json();
    const result = importPayloadSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid data format: " + result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const expensesToImport = result.data;
    let createdCount = 0;

    await prisma.$transaction(async (tx) => {
      for (const expenseData of expensesToImport) {
        const { title, amount, category, date, reference, description } = expenseData;

        // Map category to a valid one, default to "Others" if not found
        const cleanCategory = validCategories.includes(category) ? category : "Others";

        await tx.expense.create({
          data: {
            pgId,
            title,
            amount,
            category: cleanCategory,
            date: date ? new Date(date) : new Date(),
            reference: reference || null,
            description: description || null,
          },
        });

        createdCount++;
      }
    }, {
      timeout: 30000, // 30 seconds timeout to handle large bulk imports
    });

    return NextResponse.json({
      message: `Bulk import completed. Created: ${createdCount} expenses`,
      createdCount,
    }, { status: 201 });
  } catch (error: any) {
    console.error("Bulk import expenses error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
