import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const updateRoomSchema = z.object({
  floorNumber: z.number().int("Floor number must be an integer"),
  roomNumber: z.string().min(1, "Room number is required"),
  type: z.string(),
  rentAmount: z.number().positive("Rent must be a positive number"),
  depositAmount: z.number().nonnegative("Deposit cannot be negative").default(0),
  maintenanceAmount: z.number().nonnegative("Maintenance cannot be negative").default(0),
  bedCount: z.number().int().min(1, "Must have at least 1 bed").max(10).optional(),
  beds: z.array(
    z.object({
      id: z.string(),
      number: z.string().min(1),
      status: z.enum(["VACANT", "OCCUPIED", "RESERVED", "MAINTENANCE", "CLEANING"]),
    })
  ).optional(),
});

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ pgId: string; roomId: string }> }
) {
  try {
    const { pgId, roomId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Verify PG belongs to this Owner/Manager if not Super Admin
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

    // Check if Room exists in this PG
    const room = await prisma.room.findFirst({
      where: {
        id: roomId,
        floor: { pgId },
      },
      include: {
        beds: {
          include: {
            tenant: true,
          },
        },
      },
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found in this PG property" }, { status: 404 });
    }

    const body = await request.json();
    const result = updateRoomSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map((issue) => issue.message).join(", ") },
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
      beds,
    } = result.data;

    // 1. Get or create Floor
    let targetFloor = await prisma.floor.findUnique({
      where: {
        pgId_number: {
          pgId,
          number: floorNumber,
        },
      },
    });

    if (!targetFloor) {
      targetFloor = await prisma.floor.create({
        data: {
          pgId,
          number: floorNumber,
        },
      });
    }

    const targetFloorId = targetFloor.id;

    // 2. Check room number conflict on target floor
    const existingRoom = await prisma.room.findUnique({
      where: {
        floorId_number: {
          floorId: targetFloorId,
          number: roomNumber,
        },
      },
    });

    if (existingRoom && existingRoom.id !== roomId) {
      return NextResponse.json(
        { error: `Room ${roomNumber} already exists on floor ${floorNumber}` },
        { status: 400 }
      );
    }

    // 3. Bed count adjustment validations
    let bedsToDeleteIds: string[] = [];
    const newBedsToCreate: { number: string; status: "VACANT" }[] = [];

    if (bedCount !== undefined && bedCount !== room.beds.length) {
      if (bedCount > room.beds.length) {
        // Need to add beds
        const bedsToAdd = bedCount - room.beds.length;
        const existingSuffixes = new Set(room.beds.map((b) => b.number.replace(`${roomNumber}-`, "")));
        let charCode = 65; // 'A'
        while (newBedsToCreate.length < bedsToAdd) {
          const letter = String.fromCharCode(charCode);
          const bedNum = `${roomNumber}-${letter}`;
          if (!existingSuffixes.has(letter) && !room.beds.some((b) => b.number === bedNum)) {
            newBedsToCreate.push({
              number: bedNum,
              status: "VACANT" as const,
            });
          }
          charCode++;
          if (charCode > 90) {
            // fallback beyond Z
            const nextIndex = room.beds.length + newBedsToCreate.length + 1;
            newBedsToCreate.push({
              number: `${roomNumber}-${nextIndex}`,
              status: "VACANT" as const,
            });
          }
        }
      } else {
        // Need to delete beds
        const bedsToDeleteCount = room.beds.length - bedCount;
        const vacantBeds = room.beds.filter((b) => b.status === "VACANT" && !b.tenant);
        if (vacantBeds.length < bedsToDeleteCount) {
          return NextResponse.json(
            {
              error: `Cannot reduce bed count. There are currently ${
                room.beds.length - vacantBeds.length
              } occupied or reserved beds, which exceeds the target count of ${bedCount}. Please checkout tenants or change bed status first.`,
            },
            { status: 400 }
          );
        }

        // Sort vacant beds descending alphabetically so we delete from the end (e.g. C, then B)
        const vacantBedsSorted = [...vacantBeds].sort((a, b) => b.number.localeCompare(a.number));
        bedsToDeleteIds = vacantBedsSorted.slice(0, bedsToDeleteCount).map((b) => b.id);
      }
    }

    // 4. Validate manual bed status/number edits
    if (beds && Array.isArray(beds)) {
      for (const bedInput of beds) {
        const existingBed = room.beds.find((b) => b.id === bedInput.id);
        if (!existingBed) continue;

        // If trying to change occupied status, make sure no active tenant is assigned
        if (existingBed.status === "OCCUPIED" && bedInput.status !== "OCCUPIED") {
          const tenant = await prisma.tenant.findUnique({
            where: { bedId: existingBed.id },
          });
          if (tenant) {
            return NextResponse.json(
              {
                error: `Cannot change status of bed ${existingBed.number} because it has an active tenant (${tenant.name}). Please checkout the tenant first.`,
              },
              { status: 400 }
            );
          }
        }
      }
    }

    // 5. Database update transaction
    const finalRoom = await prisma.$transaction(async (tx) => {
      // Delete beds if count reduced
      if (bedsToDeleteIds.length > 0) {
        await tx.bed.deleteMany({
          where: { id: { in: bedsToDeleteIds } },
        });
      }

      // Automatically update existing bed numbers if room number changes
      if (roomNumber !== room.number) {
        for (const bed of room.beds) {
          if (bed.number.startsWith(`${room.number}-`)) {
            const suffix = bed.number.substring(room.number.length + 1);
            await tx.bed.update({
              where: { id: bed.id },
              data: { number: `${roomNumber}-${suffix}` },
            });
          }
        }
      }

      // Update manual bed status/number changes
      if (beds && Array.isArray(beds)) {
        for (const bedInput of beds) {
          await tx.bed.update({
            where: { id: bedInput.id },
            data: {
              status: bedInput.status,
              number: bedInput.number,
            },
          });
        }
      }

      // Create new beds if count increased
      if (newBedsToCreate.length > 0) {
        await tx.bed.createMany({
          data: newBedsToCreate.map((b) => ({
            roomId,
            number: b.number,
            status: b.status,
          })),
        });
      }

      // Update Room
      const updatedRoom = await tx.room.update({
        where: { id: roomId },
        data: {
          number: roomNumber,
          type,
          rentAmount,
          depositAmount,
          maintenanceAmount,
          floorId: targetFloorId,
        },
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
      });

      // Cleanup old floor if empty
      if (room.floorId !== targetFloorId) {
        const remainingRooms = await tx.room.count({
          where: { floorId: room.floorId },
        });
        if (remainingRooms === 0) {
          await tx.floor.delete({
            where: { id: room.floorId },
          });
        }
      }

      return updatedRoom;
    });

    return NextResponse.json(finalRoom);
  } catch (error: any) {
    console.error("Update Room error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ pgId: string; roomId: string }> }
) {
  try {
    const { pgId, roomId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Verify PG belongs to this Owner/Manager if not Super Admin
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

    // Check if Room exists in this PG
    const room = await prisma.room.findFirst({
      where: {
        id: roomId,
        floor: { pgId },
      },
      include: {
        beds: {
          include: {
            tenant: true,
          },
        },
      },
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found in this PG property" }, { status: 404 });
    }

    // Validate that there are no active tenants in the room
    const occupiedBed = room.beds.find((b) => b.status === "OCCUPIED" || b.tenant);
    if (occupiedBed) {
      return NextResponse.json(
        { error: "Cannot delete room with active tenants. Please checkout or move tenants first." },
        { status: 400 }
      );
    }

    // Perform deletion in a transaction to clean up floor if empty and catch database errors
    try {
      await prisma.$transaction(async (tx) => {
        // Delete Room (cascades to Beds)
        await tx.room.delete({
          where: { id: roomId },
        });

        // Clean up floor if it is empty
        const remainingRooms = await tx.room.count({
          where: { floorId: room.floorId },
        });
        if (remainingRooms === 0) {
          await tx.floor.delete({
            where: { id: room.floorId },
          });
        }
      });
    } catch (dbErr: any) {
      // Check for foreign key violation (e.g. historical rent records point to a bed)
      if (dbErr.code === "P2003") {
        return NextResponse.json(
          {
            error: "Cannot delete this room because it has historical rent or payment records associated with its beds. You can mark its beds as MAINTENANCE or CLEANING instead.",
          },
          { status: 400 }
        );
      }
      throw dbErr;
    }

    return NextResponse.json({ message: "Room deleted successfully" });
  } catch (error: any) {
    console.error("Delete Room error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
