import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const createPgSchema = z.object({
  pgName: z.string().min(2, "PG Name must be at least 2 characters"),
  pgAddress: z.string().min(5, "Address must be at least 5 characters"),
  pgPhone: z.string().min(10, "Phone number must be at least 10 characters"),
  pgDescription: z.string().optional().nullable(),
  foodCharges: z.number().default(0),
  electricityRate: z.number().default(0),
  waterRate: z.number().default(0),
  maintenanceRate: z.number().default(0),
  depositAmount: z.number().default(0),
  
  // SMTP Settings
  smtpHost: z.string().optional().nullable(),
  smtpPort: z.string().optional().nullable(),
  smtpUser: z.string().optional().nullable(),
  smtpPass: z.string().optional().nullable(),
  smtpFrom: z.string().optional().nullable(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ ownerId: string }> }
) {
  try {
    const { ownerId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden: Super Admin only" }, { status: 403 });
    }

    const body = await request.json();
    const result = createPgSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const data = result.data;

    // Verify Owner exists
    const owner = await prisma.user.findUnique({
      where: { id: ownerId, role: "PG_OWNER" },
      include: {
        subscriptions: {
          where: { status: "ACTIVE" },
        },
      },
    });

    if (!owner) {
      return NextResponse.json({ error: "PG Owner not found" }, { status: 404 });
    }

    // Verify subscription limits
    const activeSub = owner.subscriptions[0];
    if (!activeSub) {
      return NextResponse.json({ error: "Owner has no active subscription" }, { status: 400 });
    }

    const currentPgCount = await prisma.pG.count({
      where: { ownerId },
    });

    if (currentPgCount >= activeSub.maxPGs) {
      return NextResponse.json(
        { error: `Limit exceeded: Owner has registered ${currentPgCount}/${activeSub.maxPGs} properties allowed by subscription.` },
        { status: 400 }
      );
    }

    // Create PG Property and settings in a transaction
    const newPg = await prisma.$transaction(async (tx) => {
      const pg = await tx.pG.create({
        data: {
          name: data.pgName,
          address: data.pgAddress,
          phone: data.pgPhone,
          description: data.pgDescription,
          foodCharges: data.foodCharges,
          electricityRate: data.electricityRate,
          waterRate: data.waterRate,
          maintenanceRate: data.maintenanceRate,
          depositAmount: data.depositAmount,
          ownerId,
        },
      });

      if (data.smtpHost && data.smtpHost.trim() !== "") {
        const smtpKeys = [
          { key: "SMTP_HOST", value: data.smtpHost },
          { key: "SMTP_PORT", value: data.smtpPort || "587" },
          { key: "SMTP_USER", value: data.smtpUser || "" },
          { key: "SMTP_PASS", value: data.smtpPass || "" },
          { key: "SMTP_FROM", value: data.smtpFrom || "" },
        ];

        for (const item of smtpKeys) {
          await tx.settings.create({
            data: {
              pgId: pg.id,
              key: item.key,
              value: item.value,
            },
          });
        }
      }

      return pg;
    });

    return NextResponse.json({
      message: "Additional PG property added successfully",
      pg: {
        id: newPg.id,
        name: newPg.name,
        address: newPg.address,
      },
    }, { status: 201 });

  } catch (error: any) {
    console.error("Add additional PG error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
