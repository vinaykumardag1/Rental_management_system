import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const role = request.headers.get("x-user-role");

    if (role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden: Super Admin access required." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";

    const where: any = {};

    if (status && status !== "ALL") {
      where.status = status;
    }

    if (search.trim()) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { propertyName: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
      ];
    }

    const leads = await prisma.clientInquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const counts = {
      total: await prisma.clientInquiry.count(),
      newLeads: await prisma.clientInquiry.count({ where: { status: "NEW" } }),
      contacted: await prisma.clientInquiry.count({ where: { status: "CONTACTED" } }),
      callScheduled: await prisma.clientInquiry.count({ where: { status: "CALL_SCHEDULED" } }),
      converted: await prisma.clientInquiry.count({ where: { status: "CONVERTED" } }),
    };

    return NextResponse.json({
      leads,
      counts,
    });
  } catch (error: any) {
    console.error("Fetch admin leads error:", error);
    return NextResponse.json({ error: "Failed to fetch client leads." }, { status: 500 });
  }
}
