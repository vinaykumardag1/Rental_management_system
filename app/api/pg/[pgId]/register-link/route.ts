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

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // List all registrations for this PG
    const registrations = await prisma.registration.findMany({
      where: { pgId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(registrations);
  } catch (error: any) {
    console.error("Fetch registrations link error:", error);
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

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Generate random code e.g. reg-abc123xyz
    const randomCode = "reg-" + Math.random().toString(36).substring(2, 8) + Math.random().toString(36).substring(2, 8);

    const registrationLink = await prisma.registration.create({
      data: {
        pgId,
        code: randomCode,
        tenantDetails: {},
        documents: {},
        status: "PENDING_APPROVAL",
      },
    });

    return NextResponse.json(registrationLink, { status: 201 });
  } catch (error: any) {
    console.error("Generate registration link error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
