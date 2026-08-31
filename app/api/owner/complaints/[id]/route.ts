import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized: Owners and Managers only" }, { status: 401 });
    }

    const complaint = await prisma.adminComplaint.findUnique({
      where: { id },
    });

    if (!complaint || complaint.ownerId !== userId) {
      return NextResponse.json({ error: "Not found or not authorized to delete this complaint" }, { status: 404 });
    }

    await prisma.adminComplaint.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Support ticket deleted" });
  } catch (error: any) {
    console.error("Owner support complaint deletion error:", error);
    return NextResponse.json({ error: "Failed to delete support request" }, { status: 500 });
  }
}
