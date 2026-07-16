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

    // Verify access
    if (role !== "SUPER_ADMIN") {
      const pgAccess = await prisma.pG.findFirst({
        where: {
          id: pgId,
          OR: [{ ownerId: userId }, { managerId: userId }],
        },
      });
      if (!pgAccess) {
        return NextResponse.json({ error: "Access Denied" }, { status: 403 });
      }
    }

    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get("tenantId");

    const filter: any = { pgId };
    if (tenantId) {
      filter.tenantId = tenantId;
    }

    const logs = await prisma.whatsAppMessageLog.findMany({
      where: filter,
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100, // Limit to last 100 entries for performance
    });

    return NextResponse.json(logs);
  } catch (error: any) {
    console.error("Fetch WhatsApp logs error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
