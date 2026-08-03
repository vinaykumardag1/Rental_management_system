import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { notifySuperAdmins } from "@/lib/notificationService";
import type { PG } from "@prisma/client";
import { z } from "zod";

const pgSchema = z.object({
  name: z.string().min(2, "PG Name is required"),
  address: z.string().min(5, "Address is required"),
  phone: z.string().min(10, "Phone number is required"),
  description: z.string().optional(),
  foodCharges: z.number().default(0),
  electricityRate: z.number().default(0),
  waterRate: z.number().default(0),
  maintenanceRate: z.number().default(0),
  depositAmount: z.number().default(0),
});

export async function GET(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || !role) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let pgs: PG[] = [];

    if (role === "SUPER_ADMIN") {
      pgs = await prisma.pG.findMany({
        orderBy: { createdAt: "desc" },
      });
    } else if (role === "PG_OWNER") {
      pgs = await prisma.pG.findMany({
        where: { ownerId: userId },
        orderBy: { createdAt: "desc" },
      });
    } else if (role === "MANAGER" || role === "STAFF") {
      // Find PG where user is registered as manager or staff
      pgs = await prisma.pG.findMany({
        where: {
          OR: [
            { managerId: userId },
            { staff: { some: { userId: userId } } },
          ],
        },
        orderBy: { createdAt: "desc" },
      });
    } else if (role === "TENANT") {
      const tenant = await prisma.tenant.findUnique({
        where: { userId },
        include: { pg: true },
      });
      if (tenant?.pg) {
        pgs = [tenant.pg];
      }
    }

    return NextResponse.json(pgs);
  } catch (error: any) {
    console.error("Fetch PGs error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || role !== "PG_OWNER") {
      return NextResponse.json({ error: "Forbidden: Only PG Owners can create PGs" }, { status: 403 });
    }

    // Verify subscription allows creating another PG
    const activeSub = await prisma.subscription.findFirst({
      where: { userId, status: "ACTIVE" },
    });

    if (!activeSub) {
      return NextResponse.json({ error: "No active subscription found. Please subscribe to add PGs." }, { status: 403 });
    }

    const currentPgCount = await prisma.pG.count({
      where: { ownerId: userId },
    });

    if (currentPgCount >= activeSub.maxPGs) {
      return NextResponse.json(
        { error: `You have reached the maximum PG limit (${activeSub.maxPGs}) for your plan.` },
        { status: 403 }
      );
    }

    const body = await request.json();
    const result = pgSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const data = result.data;

    const pg = await prisma.pG.create({
      data: {
        name: data.name,
        address: data.address,
        phone: data.phone,
        description: data.description,
        foodCharges: data.foodCharges,
        electricityRate: data.electricityRate,
        waterRate: data.waterRate,
        maintenanceRate: data.maintenanceRate,
        depositAmount: data.depositAmount,
        ownerId: userId,
      },
      include: {
        owner: {
          select: { name: true, email: true },
        },
      },
    });

    notifySuperAdmins(
      `New PG Property Created`,
      `Owner ${pg.owner.name} registered a new property: "${pg.name}" at ${pg.address}.`,
      "ALERT"
    ).catch((e) => console.error("Notification error:", e));

    return NextResponse.json(pg, { status: 201 });
  } catch (error: any) {
    console.error("Create PG error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
