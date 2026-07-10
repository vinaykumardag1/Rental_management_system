import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const roomSchema = z.object({
  floorNumber: z.number().int("Floor number must be an integer"),
  roomNumber: z.string().min(1, "Room number is required"),
  type: z.string().default("Double Sharing"), // e.g. Single, Double, Triple
  rentAmount: z.number().positive("Rent must be a positive number"),
  depositAmount: z.number().nonnegative("Deposit cannot be negative").default(0),
  maintenanceAmount: z.number().nonnegative("Maintenance cannot be negative").default(0),
  bedCount: z.number().int().min(1, "Must have at least 1 bed").max(10),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || !role) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify ownership or access
    if (role !== "SUPER_ADMIN") {
      if (pgId === "all") {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }
      const pg = await prisma.pG.findFirst({
        where: {
          id: pgId,
          OR: [
            { ownerId: userId },
            { managerId: userId },
            { staff: { some: { userId: userId } } },
            { tenants: { some: { userId: userId } } },
          ],
        },
      });

      if (!pg) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }
    }

    const floors = await prisma.floor.findMany({
      where: pgId === "all" ? {} : { pgId },
      include: {
        pg: {
          select: {
            id: true,
            name: true,
          },
        },
        rooms: {
          include: {
            beds: {
              include: {
                tenant: {
                  select: {
                    id: true,
                    name: true,
                    phone: true,
                    email: true,
                    status: true,
                  },
                },
              },
              orderBy: { number: "asc" },
            },
          },
          orderBy: { number: "asc" },
        },
      },
      orderBy: { number: "asc" },
    });

    return NextResponse.json(floors);
  } catch (error: any) {
    console.error("Fetch Rooms error:", error);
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
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (pgId === "all") {
      return NextResponse.json({ error: "Cannot create room in system-wide view. Please select a specific property." }, { status: 400 });
    }

    // Verify PG belongs to this Owner/Manager
    if (role !== "SUPER_ADMIN") {
      const pg = await prisma.pG.findFirst({
        where: {
          id: pgId,
          OR: [
            { ownerId: userId },
            { managerId: userId },
          ],
        },
      });

      if (!pg) {
        return NextResponse.json({ error: "PG property not found or unauthorized" }, { status: 404 });
      }
    }

    const body = await request.json();
    const result = roomSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const {
      floorNumber,
      roomNumber,
      type,
      rentAmount,
      depositAmount,
      maintenanceAmount,
      bedCount,
    } = result.data;

    // 1. Get or create Floor
    let floor = await prisma.floor.findUnique({
      where: {
        pgId_number: {
          pgId,
          number: floorNumber,
        },
      },
    });

    if (!floor) {
      floor = await prisma.floor.create({
        data: {
          pgId,
          number: floorNumber,
        },
      });
    }

    // 2. Check if Room already exists on this Floor
    const existingRoom = await prisma.room.findUnique({
      where: {
        floorId_number: {
          floorId: floor.id,
          number: roomNumber,
        },
      },
    });

    if (existingRoom) {
      return NextResponse.json(
        { error: `Room ${roomNumber} already exists on floor ${floorNumber}` },
        { status: 400 }
      );
    }

    // 3. Create Room and its Beds
    const newRoom = await prisma.room.create({
      data: {
        floorId: floor.id,
        number: roomNumber,
        type,
        rentAmount,
        depositAmount,
        maintenanceAmount,
        beds: {
          create: Array.from({ length: bedCount }).map((_, i) => ({
            number: `${roomNumber}-${String.fromCharCode(65 + i)}`, // e.g., 101-A, 101-B
            status: "VACANT",
          })),
        },
      },
      include: {
        beds: true,
      },
    });

    return NextResponse.json(newRoom, { status: 201 });
  } catch (error: any) {
    console.error("Create Room error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
