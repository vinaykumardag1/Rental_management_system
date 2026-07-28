import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const updateTenantSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format"),
  phone: z.string().min(1, "Phone is required"),
  fatherName: z.string().nullable().optional(),
  dob: z.string().nullable().optional(),
  gender: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  emergencyContact: z.string().nullable().optional(),
  occupation: z.string().nullable().optional(),
  company: z.string().nullable().optional(),
  bloodGroup: z.string().nullable().optional(),
  vehicleNum: z.string().nullable().optional(),
  aadhaarNum: z.string().nullable().optional(),
  panNum: z.string().nullable().optional(),
  passportNum: z.string().nullable().optional(),
  policeVerified: z.boolean().optional(),
  status: z.string().default("ACTIVE"),
  bedId: z.string().nullable().optional(),
});

async function checkAccess(request: Request, pgId: string) {
  const userId = request.headers.get("x-user-id");
  const role = request.headers.get("x-user-role");

  if (!userId || !role) {
    return { authorized: false, error: "Unauthorized", status: 401 };
  }

  if (role === "SUPER_ADMIN") {
    return { authorized: true, role, userId };
  }

  if (pgId === "all") {
    return { authorized: false, error: "Access denied", status: 403 };
  }

  // Check if owner or manager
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
    return { authorized: false, error: "Access denied", status: 403 };
  }

  return { authorized: true, role, userId };
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pgId: string; tenantId: string }> }
) {
  try {
    const { pgId, tenantId } = await params;
    console.log("[API GET TENANT] pgId parameter:", pgId);
    console.log("[API GET TENANT] tenantId parameter:", tenantId);

    const access = await checkAccess(request, pgId);
    console.log("[API GET TENANT] Access check result:", access);
    if (!access.authorized) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            status: true,
          },
        },
        bed: {
          include: {
            room: {
              include: {
                floor: true,
              },
            },
          },
        },
        documents: true,
        rents: {
          orderBy: [
            { year: "desc" },
            { month: "desc" },
          ],
        },
        payments: {
          orderBy: {
            createdAt: "desc",
          },
        },
        pg: {
          include: {
            settings: true,
          },
        },
      },
    });

    if (!tenant || (access.role !== "SUPER_ADMIN" && tenant.pgId !== pgId)) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    return NextResponse.json(tenant);
  } catch (error: any) {
    console.error("Fetch tenant detail error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ pgId: string; tenantId: string }> }
) {
  try {
    const { pgId, tenantId } = await params;
    const access = await checkAccess(request, pgId);
    if (!access.authorized) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const tenant = await prisma.tenant.findFirst({
      where: {
        id: tenantId,
        ...(access.role !== "SUPER_ADMIN" ? { pgId } : {}),
      },
    });

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    const body = await request.json();
    const result = updateTenantSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const data = result.data;

    // Handle Bed Change
    let finalBedId = tenant.bedId;
    if (data.bedId !== undefined && data.bedId !== tenant.bedId) {
      // If previous bed exists, free it
      if (tenant.bedId) {
        await prisma.bed.update({
          where: { id: tenant.bedId },
          data: { status: "VACANT" },
        });
      }
      
      // If new bed is set, occupy it
      if (data.bedId) {
        const bed = await prisma.bed.findUnique({
          where: { id: data.bedId },
        });
        if (bed && bed.status === "VACANT") {
          await prisma.bed.update({
            where: { id: data.bedId },
            data: { status: "OCCUPIED" },
          });
          finalBedId = data.bedId;
        } else if (bed) {
          return NextResponse.json({ error: "Selected bed is not vacant" }, { status: 400 });
        } else {
          return NextResponse.json({ error: "Selected bed does not exist" }, { status: 400 });
        }
      } else {
        finalBedId = null;
      }
    }

    // If status is changed to INACTIVE, free the bed
    if (data.status === "INACTIVE" && finalBedId) {
      await prisma.bed.update({
        where: { id: finalBedId },
        data: { status: "VACANT" },
      });
      finalBedId = null;
    }

    // Update User credentials if linked
    if (tenant.userId) {
      await prisma.user.update({
        where: { id: tenant.userId },
        data: {
          email: data.email,
          name: data.name,
          phone: data.phone,
        },
      });
    }

    // Update Tenant
    const updatedTenant = await prisma.tenant.update({
      where: { id: tenantId },
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        fatherName: data.fatherName,
        dob: data.dob ? new Date(data.dob) : null,
        gender: data.gender,
        address: data.address,
        emergencyContact: data.emergencyContact,
        occupation: data.occupation,
        company: data.company,
        bloodGroup: data.bloodGroup,
        vehicleNum: data.vehicleNum,
        aadhaarNum: data.aadhaarNum,
        panNum: data.panNum,
        passportNum: data.passportNum,
        policeVerified: data.policeVerified ?? tenant.policeVerified,
        status: data.status,
        bedId: finalBedId,
      },
    });

    return NextResponse.json(updatedTenant);
  } catch (error: any) {
    console.error("Update tenant error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ pgId: string; tenantId: string }> }
) {
  try {
    const { pgId, tenantId } = await params;
    const access = await checkAccess(request, pgId);
    if (!access.authorized) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const tenant = await prisma.tenant.findFirst({
      where: {
        id: tenantId,
        ...(access.role !== "SUPER_ADMIN" ? { pgId } : {}),
      },
    });

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    // Free bed first
    if (tenant.bedId) {
      await prisma.bed.update({
        where: { id: tenant.bedId },
        data: { status: "VACANT" },
      });
    }

    const userId = tenant.userId;

    // Delete Tenant (cascades to rents, documents, etc.)
    await prisma.tenant.delete({
      where: { id: tenantId },
    });

    // Delete associated login user account if present
    if (userId) {
      await prisma.user.delete({
        where: { id: userId },
      });
    }

    return NextResponse.json({ message: "Tenant and user profile deleted successfully" });
  } catch (error: any) {
    console.error("Delete tenant error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
