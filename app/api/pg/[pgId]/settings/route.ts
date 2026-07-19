import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Owner, Manager or Admin privileges required" }, { status: 403 });
    }

    // Verify access to the specific PG
    if (role !== "SUPER_ADMIN") {
      const pgAccess = await prisma.pG.findFirst({
        where: {
          id: pgId,
          OR: [{ ownerId: userId }, { managerId: userId }],
        },
      });
      if (!pgAccess) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }
    }

    const dbSettings = await prisma.settings.findMany({
      where: { pgId },
    });

    // Format as a simple key-value dictionary
    const settingsMap: Record<string, string> = {};
    dbSettings.forEach((item) => {
      settingsMap[item.key] = item.value;
    });

    return NextResponse.json(settingsMap);
  } catch (error: any) {
    console.error("Fetch PG settings error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Owner, Manager or Admin privileges required" }, { status: 403 });
    }

    // Verify access to the specific PG
    if (role !== "SUPER_ADMIN") {
      const pgAccess = await prisma.pG.findFirst({
        where: {
          id: pgId,
          OR: [{ ownerId: userId }, { managerId: userId }],
        },
      });
      if (!pgAccess) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }
    }

    const body = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    // Upsert each setting key-value pair in a transaction
    await prisma.$transaction(
      Object.entries(body).map(([key, value]) => {
        const valStr = String(value);
        return prisma.settings.upsert({
          where: {
            pgId_key: {
              pgId,
              key,
            },
          },
          update: { value: valStr },
          create: {
            pgId,
            key,
            value: valStr,
          },
        });
      })
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Update PG settings error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
