import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    if (!token) {
      return NextResponse.json({ error: "QR token is required" }, { status: 400 });
    }

    // 1. Try to find QR Code by unique token
    const qr = await prisma.qRCode.findUnique({
      where: { token },
      include: {
        pg: {
          select: {
            id: true,
            name: true,
            address: true,
            phone: true,
          },
        },
      },
    });

    if (qr) {
      return NextResponse.json({
        success: true,
        qr: {
          token: qr.token,
          propertyId: qr.propertyId,
          propertyName: qr.pg.name,
          address: qr.pg.address,
          phone: qr.pg.phone,
          branchId: qr.branchId || null,
          building: qr.building || null,
          floor: qr.floor || null,
          roomNumber: qr.roomNumber || null,
        },
      });
    }

    // 2. Fallback: check if token is a direct PG property ID
    const pg = await prisma.pG.findUnique({
      where: { id: token },
      select: {
        id: true,
        name: true,
        address: true,
        phone: true,
      },
    });

    if (pg) {
      return NextResponse.json({
        success: true,
        qr: {
          token,
          propertyId: pg.id,
          propertyName: pg.name,
          address: pg.address,
          phone: pg.phone,
          branchId: null,
          building: null,
          floor: null,
          roomNumber: null,
        },
      });
    }

    return NextResponse.json({ error: "Invalid or expired QR code" }, { status: 404 });
  } catch (error: any) {
    console.error("Public QR resolution error:", error);
    return NextResponse.json({ error: "Failed to resolve QR token" }, { status: 500 });
  }
}
