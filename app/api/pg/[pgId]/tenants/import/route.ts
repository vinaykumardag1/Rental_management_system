import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const importTenantSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format"),
  phone: z.string().min(1, "Phone is required"),
  fatherName: z.string().optional(),
  dob: z.string().optional(),
  gender: z.string().optional(),
  address: z.string().optional(),
  emergencyContact: z.string().optional(),
  occupation: z.string().optional(),
  company: z.string().optional(),
  bloodGroup: z.string().optional(),
  vehicleNum: z.string().optional(),
  aadhaarNum: z.string().optional(),
  panNum: z.string().optional(),
  passportNum: z.string().optional(),
  joiningDate: z.string().optional(),
  roomNumber: z.string().optional(),
  bedNumber: z.string().optional(),
});

const importPayloadSchema = z.array(importTenantSchema);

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
    const pg = await prisma.pG.findFirst({
      where: {
        id: pgId,
        ...(role !== "SUPER_ADMIN" ? {
          OR: [
            { ownerId: userId },
            { managerId: userId },
          ],
        } : {}),
      },
    });

    if (!pg) {
      return NextResponse.json({ error: "PG property not found or unauthorized" }, { status: 404 });
    }

    const body = await request.json();
    const result = importPayloadSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid data format: " + result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const tenantsToImport = result.data;

    // Pre-calculate password hashes outside the transaction to avoid blocking the event loop and database lock timeout
    const hashedPasswords = await Promise.all(
      tenantsToImport.map(async (tenant) => {
        const defaultPassword = tenant.phone.substring(0, 6) + "@StayHub";
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(defaultPassword, salt);
        return { email: tenant.email, hash };
      })
    );
    const passwordHashMap = new Map(hashedPasswords.map(item => [item.email, item.hash]));

    let createdCount = 0;
    let skippedCount = 0;
    const skippedEmails: string[] = [];
    const warnings: string[] = [];

    // Process tenants in a transaction
    await prisma.$transaction(async (tx) => {
      // 1. Fetch matching Users
      const emails = tenantsToImport.map((t) => t.email);
      const existingUsers = await tx.user.findMany({
        where: { email: { in: emails } },
      });
      const userMap = new Map<string, typeof existingUsers[0]>();
      for (const u of existingUsers) {
        userMap.set(u.email, u);
      }

      // 2. Fetch matching Tenants in this PG
      const existingTenants = await tx.tenant.findMany({
        where: {
          pgId,
          email: { in: emails },
        },
      });
      const tenantMap = new Map<string, typeof existingTenants[0]>();
      for (const t of existingTenants) {
        tenantMap.set(t.email, t);
      }

      // 3. Fetch matching Beds in this PG
      const bedNumbers = tenantsToImport.map((t) => t.bedNumber).filter(Boolean) as string[];
      const roomNumbers = tenantsToImport.map((t) => t.roomNumber).filter(Boolean) as string[];

      const beds = bedNumbers.length > 0 && roomNumbers.length > 0
        ? await tx.bed.findMany({
            where: {
              number: { in: bedNumbers },
              room: {
                number: { in: roomNumbers },
                floor: { pgId },
              },
            },
            include: {
              room: true,
            },
          })
        : [];
      
      const bedMap = new Map<string, typeof beds[0]>();
      for (const b of beds) {
        bedMap.set(`${b.room.number}_${b.number}`, b);
      }

      for (const tenantData of tenantsToImport) {
        const {
          name,
          email,
          phone,
          fatherName,
          dob,
          gender,
          address,
          emergencyContact,
          occupation,
          company,
          bloodGroup,
          vehicleNum,
          aadhaarNum,
          panNum,
          passportNum,
          joiningDate,
          roomNumber,
          bedNumber,
        } = tenantData;

        // Check if user already exists
        let user = userMap.get(email);

        if (user) {
          // Check if this user is already a tenant in this specific PG
          const existingTenant = tenantMap.get(email);

          if (existingTenant) {
            skippedCount++;
            skippedEmails.push(email);
            continue;
          }

          // Update existing user role if needed
          user = await tx.user.update({
            where: { id: user.id },
            data: { role: "TENANT", status: "ACTIVE" },
          });
          userMap.set(email, user);
        } else {
          // Create User credentials
          const passwordHash = passwordHashMap.get(email)!;

          user = await tx.user.create({
            data: {
              email,
              name,
              passwordHash,
              phone,
              role: "TENANT",
              status: "ACTIVE",
            },
          });
          userMap.set(email, user);
        }

        // Handle Bed Allocation
        let bedId: string | null = null;
        let foundBed: any = null;

        if (roomNumber && bedNumber) {
          foundBed = bedMap.get(`${roomNumber}_${bedNumber}`);

          if (!foundBed) {
            warnings.push(
              `Tenant "${name}" (${email}): Bed "${bedNumber}" in Room "${roomNumber}" was not found. Imported as unallocated.`
            );
          } else if (foundBed.status !== "VACANT") {
            warnings.push(
              `Tenant "${name}" (${email}): Bed "${bedNumber}" in Room "${roomNumber}" is currently "${foundBed.status}". Imported as unallocated.`
            );
            foundBed = null;
          } else {
            bedId = foundBed.id;
            // Mark as occupied in memory to prevent other imports from selecting the same bed
            foundBed.status = "OCCUPIED";
          }
        }

        // Create Tenant Profile
        const tenantProfile = await tx.tenant.create({
          data: {
            userId: user.id,
            pgId,
            bedId,
            name,
            email,
            phone,
            fatherName: fatherName || null,
            dob: dob ? new Date(dob) : null,
            gender: gender || null,
            address: address || null,
            emergencyContact: emergencyContact || null,
            occupation: occupation || null,
            company: company || null,
            bloodGroup: bloodGroup || null,
            vehicleNum: vehicleNum || null,
            aadhaarNum: aadhaarNum || null,
            panNum: panNum || null,
            passportNum: passportNum || null,
            joiningDate: joiningDate ? new Date(joiningDate) : new Date(),
            status: "ACTIVE",
          },
        });
        tenantMap.set(email, tenantProfile);

        // Update Bed status and generate initial rent invoice if bed was allocated
        if (bedId && foundBed) {
          await tx.bed.update({
            where: { id: bedId },
            data: { status: "OCCUPIED" },
          });

          const currentDate = new Date();
          const currentMonth = currentDate.getMonth() + 1; // 1-indexed
          const currentYear = currentDate.getFullYear();

          const rentAmt = Number(foundBed.room.rentAmount || 0);
          const foodAmt = Number(pg.foodCharges || 0);
          const maintAmt = Number(foundBed.room.maintenanceAmount || 0);
          const totalAmt = rentAmt + foodAmt + maintAmt;

          await tx.rent.create({
            data: {
              tenantId: tenantProfile.id,
              pgId,
              bedId,
              month: currentMonth,
              year: currentYear,
              rentAmount: rentAmt,
              foodAmount: foodAmt,
              maintenanceAmount: maintAmt,
              totalAmount: totalAmt,
              status: "UNPAID",
              dueDate: new Date(currentYear, currentMonth - 1, 10), // Due by 10th of this month
            },
          });
        }

        createdCount++;
      }
    }, {
      timeout: 90000, // 90 seconds timeout to handle large bulk imports
    });

    return NextResponse.json({
      message: `Bulk import completed. Created: ${createdCount}, Skipped: ${skippedCount}`,
      createdCount,
      skippedCount,
      skippedEmails,
      warnings,
    }, { status: 201 });
  } catch (error: any) {
    console.error("Bulk import tenants error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
