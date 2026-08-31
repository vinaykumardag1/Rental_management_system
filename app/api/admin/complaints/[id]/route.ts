import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const updateComplaintSchema = z.object({
  status: z.enum(["NEW", "IN_PROGRESS", "RESOLVED", "CLOSED"]),
  resolutionNotes: z.string().optional().nullable(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden: Super Admin only" }, { status: 403 });
    }

    const body = await request.json();
    const result = updateComplaintSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map((issue) => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const { status, resolutionNotes } = result.data;

    const complaint = await prisma.adminComplaint.update({
      where: { id },
      data: {
        status,
        resolutionNotes,
      },
    });

    return NextResponse.json({ success: true, complaint });
  } catch (error: any) {
    console.error("Admin support complaint update error:", error);
    return NextResponse.json({ error: "Failed to update support request" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden: Super Admin only" }, { status: 403 });
    }

    await prisma.adminComplaint.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Support ticket deleted" });
  } catch (error: any) {
    console.error("Admin support complaint deletion error:", error);
    return NextResponse.json({ error: "Failed to delete support request" }, { status: 500 });
  }
}
