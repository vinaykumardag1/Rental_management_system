import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PATCH(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const updated = await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });

    return NextResponse.json({
      success: true,
      count: updated.count,
    });
  } catch (error: any) {
    console.error("Error marking all notifications read:", error);
    return NextResponse.json(
      { error: error.message || "Failed to mark all notifications read" },
      { status: 500 }
    );
  }
}
