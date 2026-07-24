import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email")?.trim().toLowerCase();
    const phone = searchParams.get("phone")?.trim();

    if (!email && !phone) {
      return NextResponse.json({ exists: false });
    }

    const registration = await prisma.registration.findUnique({
      where: { code },
      select: { pgId: true },
    });

    if (!registration) {
      return NextResponse.json({ error: "Invalid registration code" }, { status: 404 });
    }

    const pgId = registration.pgId;

    // Search for active tenant in this PG with matching email or phone
    const existingTenant = await prisma.tenant.findFirst({
      where: {
        pgId,
        status: "ACTIVE",
        OR: [
          email ? { email: { equals: email, mode: "insensitive" } } : undefined,
          phone ? { phone } : undefined,
        ].filter(Boolean) as any[],
      },
      select: {
        name: true,
        email: true,
        phone: true,
      },
    });

    if (existingTenant) {
      return NextResponse.json({
        exists: true,
        name: existingTenant.name,
        email: existingTenant.email,
        phone: existingTenant.phone,
      });
    }

    return NextResponse.json({ exists: false });
  } catch (error: any) {
    console.error("Check tenant error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
