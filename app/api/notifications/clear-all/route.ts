import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function DELETE(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const deleted = await prisma.notification.deleteMany({
      where: { userId, isRead: true },
    });

    return NextResponse.json({
      success: true,
      count: deleted.count,
    });
  } catch (error: any) {
    console.error("Error clearing notifications:", error);
    return NextResponse.json(
      { error: error.message || "Failed to clear notifications" },
      { status: 500 }
    );
  }
}
