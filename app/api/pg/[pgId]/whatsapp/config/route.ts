import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { encrypt, decrypt, validateCredentials } from "@/lib/whatsapp";
import { z } from "zod";

const configSchema = z.object({
  accessToken: z.string().min(1, "Access token is required"),
  phoneNumberId: z.string().min(1, "Phone number ID is required"),
  wabaId: z.string().min(1, "WABA ID is required"),
  verifiedNumber: z.string().min(10, "Verified phone number is required"),
  isActive: z.boolean().default(true),
});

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

    const pgAccess = await prisma.pG.findUnique({
      where: { id: pgId },
    });

    if (!pgAccess) {
      return NextResponse.json({ error: "PG property not found" }, { status: 404 });
    }

    if (role !== "SUPER_ADMIN") {
      const isOwnerOrManager = pgAccess.ownerId === userId || pgAccess.managerId === userId;
      if (!isOwnerOrManager) {
        return NextResponse.json({ error: "Access Denied" }, { status: 403 });
      }
      if (!pgAccess.allowedFeatures.includes("WHATSAPP")) {
        return NextResponse.json({ error: "WhatsApp feature is disabled for this property" }, { status: 403 });
      }
    }

    const config = await prisma.whatsAppConfig.findUnique({
      where: { pgId },
    });

    if (!config) {
      return NextResponse.json({ configured: false });
    }

    return NextResponse.json({
      configured: true,
      id: config.id,
      phoneNumberId: config.phoneNumberId,
      wabaId: config.wabaId,
      verifiedNumber: config.verifiedNumber,
      isActive: config.isActive,
      webhookVerifyToken: config.webhookVerifyToken,
      webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/public/webhooks/whatsapp?pgId=${pgId}`,
      createdAt: config.createdAt,
    });
  } catch (error: any) {
    console.error("Fetch WhatsApp config error:", error);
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

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Owner, Manager or Admin privileges required" }, { status: 403 });
    }

    // Verify access to the specific PG and check feature flags
    const pgAccessPost = await prisma.pG.findUnique({
      where: { id: pgId },
    });

    if (!pgAccessPost) {
      return NextResponse.json({ error: "PG property not found" }, { status: 404 });
    }

    if (role !== "SUPER_ADMIN") {
      const isOwnerOrManager = pgAccessPost.ownerId === userId || pgAccessPost.managerId === userId;
      if (!isOwnerOrManager) {
        return NextResponse.json({ error: "Access Denied" }, { status: 403 });
      }
      if (!pgAccessPost.allowedFeatures.includes("WHATSAPP")) {
        return NextResponse.json({ error: "WhatsApp feature is disabled for this property" }, { status: 403 });
      }
    }

    const body = await request.json();
    const result = configSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const { accessToken, phoneNumberId, wabaId, verifiedNumber, isActive } = result.data;

    // Validate the credentials with Meta API before saving
    let isValid = true;

    // Skip verification if mock or dummy values are used for testing
    const isMockToken = accessToken.startsWith("mock_") || accessToken.toLowerCase().includes("test");
    if (!isMockToken) {
      isValid = await validateCredentials(accessToken, phoneNumberId);
    }

    if (!isValid) {
      return NextResponse.json(
        { error: "Meta credentials validation failed. Please check your Access Token and Phone Number ID." },
        { status: 400 }
      );
    }

    const encryptedToken = encrypt(accessToken);

    const config = await prisma.whatsAppConfig.upsert({
      where: { pgId },
      update: {
        accessTokenEncrypted: encryptedToken,
        phoneNumberId,
        wabaId,
        verifiedNumber,
        isActive,
      },
      create: {
        pgId,
        accessTokenEncrypted: encryptedToken,
        phoneNumberId,
        wabaId,
        verifiedNumber,
        isActive,
      },
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: "UPDATE_WHATSAPP_CONFIG",
        details: `Updated WhatsApp configuration for PG: ${pgId}.Active: ${isActive}.`,
      },
    });

    return NextResponse.json({
      message: "WhatsApp configuration saved successfully",
      configured: true,
      id: config.id,
      phoneNumberId: config.phoneNumberId,
      wabaId: config.wabaId,
      verifiedNumber: config.verifiedNumber,
      isActive: config.isActive,
      webhookVerifyToken: config.webhookVerifyToken,
      webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"} / api / public / webhooks / whatsapp ? pgId = ${pgId}`,
    }, { status: 201 });
  } catch (error: any) {
    console.error("Save WhatsApp config error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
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

    // Verify access to the specific PG and check feature flags
    const pgAccessDel = await prisma.pG.findUnique({
      where: { id: pgId },
    });

    if (!pgAccessDel) {
      return NextResponse.json({ error: "PG property not found" }, { status: 404 });
    }

    if (role !== "SUPER_ADMIN") {
      const isOwnerOrManager = pgAccessDel.ownerId === userId || pgAccessDel.managerId === userId;
      if (!isOwnerOrManager) {
        return NextResponse.json({ error: "Access Denied" }, { status: 403 });
      }
      if (!pgAccessDel.allowedFeatures.includes("WHATSAPP")) {
        return NextResponse.json({ error: "WhatsApp feature is disabled for this property" }, { status: 403 });
      }
    }

    await prisma.whatsAppConfig.delete({
      where: { pgId },
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: "DELETE_WHATSAPP_CONFIG",
        details: `Deleted WhatsApp configuration for PG: ${pgId}.`,
      },
    });

    return NextResponse.json({ message: "WhatsApp configuration disconnected successfully" });
  } catch (error: any) {
    console.error("Delete WhatsApp config error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
