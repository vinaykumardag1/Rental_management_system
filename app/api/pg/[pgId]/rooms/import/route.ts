import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const importRoomSchema = z.object({
  floorNumber: z.number().int("Floor number must be an integer"),
  roomNumber: z.string().min(1, "Room number is required"),
  type: z.string().default("Double Sharing"),
  rentAmount: z.number().positive("Rent must be a positive number"),
  depositAmount: z.number().nonnegative("Deposit cannot be negative").default(0),
  maintenanceAmount: z.number().nonnegative("Maintenance cannot be negative").default(0),
  bedCount: z.number().int().min(1, "Must have at least 1 bed").max(10),
});

const importPayloadSchema = z.array(importRoomSchema);

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Management access required" }, { status: 403 });
    }

    // Verify PG belongs to this Owner/Manager (or is Super Admin)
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
    const result = importPayloadSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid data format: " + result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const roomsToImport = result.data;
    let createdCount = 0;
    let skippedCount = 0;
    const skippedRooms: string[] = [];

    // Perform database operations in a transaction
    await prisma.$transaction(async (tx) => {
      // Pre-fetch all floors for this PG
      const existingFloors = await tx.floor.findMany({
        where: { pgId },
      });
      const floorMap = new Map<number, typeof existingFloors[0]>();
      for (const floor of existingFloors) {
        floorMap.set(floor.number, floor);
      }

      // Pre-fetch all rooms for this PG
      const existingRooms = await tx.room.findMany({
        where: {
          floor: { pgId },
        },
        select: {
          number: true,
          floor: {
            select: {
              number: true,
            },
          },
        },
      });
      const existingRoomsSet = new Set<string>();
      for (const room of existingRooms) {
        existingRoomsSet.add(`${room.floor.number}-${room.number}`);
      }

      for (const roomData of roomsToImport) {
        const {
          floorNumber,
          roomNumber,
          type,
          rentAmount,
          depositAmount,
          maintenanceAmount,
          bedCount,
        } = roomData;

        // 1. Get or create Floor
        let floor = floorMap.get(floorNumber);

        if (!floor) {
          floor = await tx.floor.create({
            data: {
              pgId,
              number: floorNumber,
            },
          });
          floorMap.set(floorNumber, floor);
        }

        // 2. Check if Room already exists on this Floor
        const roomKey = `${floorNumber}-${roomNumber}`;
        if (existingRoomsSet.has(roomKey)) {
          skippedCount++;
          skippedRooms.push(`Floor ${floorNumber} Room ${roomNumber}`);
          continue;
        }

        // Add to set to prevent duplicate inserts from the same payload
        existingRoomsSet.add(roomKey);

        // 3. Create Room and its Beds
        await tx.room.create({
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
        });

        createdCount++;
      }
    }, {
      timeout: 90000, // 90 seconds timeout to handle large bulk imports
    });

    return NextResponse.json({
      message: `Bulk import completed. Created: ${createdCount}, Skipped: ${skippedCount}`,
      createdCount,
      skippedCount,
      skippedRooms,
    }, { status: 201 });
  } catch (error: any) {
    console.error("Bulk import rooms error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
