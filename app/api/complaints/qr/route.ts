import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import QRCodeLib from "qrcode";
import { z } from "zod";

const createQrSchema = z.object({
  propertyId: z.string().min(1, "Property ID is required"),
  branchId: z.string().optional().nullable(),
  building: z.string().optional().nullable(),
  floor: z.string().optional().nullable(),
  roomNumber: z.string().optional().nullable(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const propertyId = searchParams.get("propertyId");

    if (!propertyId) {
      return NextResponse.json({ error: "Property ID is required" }, { status: 400 });
    }

    const qrCodes = await prisma.qRCode.findMany({
      where: propertyId === "all" ? {} : { propertyId },
      include: {
        pg: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(qrCodes);
  } catch (error: any) {
    console.error("Fetch QR codes error:", error);
    return NextResponse.json({ error: "Failed to fetch QR codes" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const result = createQrSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    const { propertyId, branchId, building, floor, roomNumber } = result.data;

    const pg = await prisma.pG.findUnique({
      where: { id: propertyId },
    });

    if (!pg) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    // Generate unique token
    const uniqueHash = Math.random().toString(36).substring(2, 10);
    const token = `qr-${pg.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${uniqueHash}`;

    // Target Public Complaint URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rentpgms.com";
    const targetUrl = `${baseUrl}/c/${token}`;

    // Generate QR Code Data URL
    const qrImage = await QRCodeLib.toDataURL(targetUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    });

    const qr = await prisma.qRCode.create({
      data: {
        propertyId,
        branchId: branchId || null,
        building: building || null,
        floor: floor || null,
        roomNumber: roomNumber || null,
        token,
        qrImage,
      },
      include: {
        pg: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json(qr, { status: 201 });
  } catch (error: any) {
    console.error("Create QR Code error:", error);
    return NextResponse.json({ error: "Failed to generate QR Code" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const qrId = searchParams.get("id");

    if (!qrId) {
      return NextResponse.json({ error: "QR Code ID is required" }, { status: 400 });
    }

    const qrCode = await prisma.qRCode.findUnique({
      where: { id: qrId },
      include: {
        pg: {
          select: {
            ownerId: true,
            managerId: true,
          },
        },
      },
    });

    if (!qrCode) {
      return NextResponse.json({ error: "QR Code not found" }, { status: 404 });
    }

    // Verify ownership/manager role if not super admin
    if (role !== "SUPER_ADMIN") {
      if (qrCode.pg.ownerId !== userId && qrCode.pg.managerId !== userId) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }
    }

    await prisma.qRCode.delete({
      where: { id: qrId },
    });

    return NextResponse.json({ success: true, message: "QR Code deleted successfully" });
  } catch (error: any) {
    console.error("Delete QR Code error:", error);
    return NextResponse.json({ error: "Failed to delete QR Code" }, { status: 500 });
  }
}
