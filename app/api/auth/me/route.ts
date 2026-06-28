import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        isEmailVerified: true,
        phone: true,
        createdAt: true,
        ownedPGs: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
        managedPGs: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
        tenantProfile: {
          select: {
            id: true,
            pgId: true,
            bedId: true,
            status: true,
          },
        },
        staffProfile: {
          select: {
            id: true,
            pgId: true,
            role: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get active subscription if PG_OWNER
    let subscription = null;
    if (user.role === "PG_OWNER") {
      subscription = await prisma.subscription.findFirst({
        where: { userId: user.id, status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
      });
    }

    return NextResponse.json({ user, subscription });
  } catch (error: any) {
    console.error("Fetch me error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
