import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const createComplaintSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(5, "Description must be at least 5 characters"),
  category: z.string().min(2, "Category is required"),
});

const updateComplaintSchema = z.object({
  status: z.enum(["OPEN", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
  assignedStaffId: z.string().nullable().optional(),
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

    const queryFilter: any = {};
    if (pgId !== "all") {
      queryFilter.pgId = pgId;
    }

    if (role === "TENANT") {
      const tenant = await prisma.tenant.findUnique({
        where: { userId },
      });
      if (!tenant) {
        return NextResponse.json({ error: "Tenant profile not found" }, { status: 404 });
      }
      queryFilter.tenantId = tenant.id;
    } else if (role !== "SUPER_ADMIN") {
      if (pgId === "all") {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }
      // Check owner/manager/staff access
      const pg = await prisma.pG.findFirst({
        where: {
          id: pgId,
          OR: [
            { ownerId: userId },
            { managerId: userId },
            { staff: { some: { userId } } },
          ],
        },
      });
      if (!pg) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }
    }

    const complaints = await prisma.complaint.findMany({
      where: queryFilter,
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        assignedStaff: {
          select: {
            id: true,
            name: true,
            phone: true,
            role: true,
          },
        },
        pg: {
          select: {
            id: true,
            name: true,
          },
        },
        replies: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(complaints);
  } catch (error: any) {
    console.error("Fetch complaints error:", error);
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

    if (!userId || role !== "TENANT") {
      return NextResponse.json({ error: "Forbidden: Only tenants can file complaints" }, { status: 403 });
    }

    if (pgId === "all") {
      return NextResponse.json({ error: "Cannot create complaint in system-wide view. Please select a specific property." }, { status: 400 });
    }

    const tenant = await prisma.tenant.findUnique({
      where: { userId },
    });

    if (!tenant || tenant.pgId !== pgId) {
      return NextResponse.json({ error: "Tenant not registered in this PG" }, { status: 404 });
    }

    const body = await request.json();
    const result = createComplaintSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const { title, description, category } = result.data;

    const complaint = await prisma.complaint.create({
      data: {
        tenantId: tenant.id,
        pgId,
        title,
        description,
        category,
        status: "OPEN",
      },
    });

    return NextResponse.json(complaint, { status: 201 });
  } catch (error: any) {
    console.error("Create complaint error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "STAFF" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = new URL(request.url).searchParams;
    const complaintId = searchParams.get("complaintId");

    if (!complaintId) {
      return NextResponse.json({ error: "Complaint ID is required in query params" }, { status: 400 });
    }

    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
    });

    if (!complaint || (role !== "SUPER_ADMIN" && pgId !== "all" && complaint.pgId !== pgId)) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    const body = await request.json();
    const result = updateComplaintSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const { status, assignedStaffId } = result.data;

    const updatedComplaint = await prisma.complaint.update({
      where: { id: complaintId },
      data: {
        ...(status && { status }),
        ...(assignedStaffId !== undefined && { assignedStaffId }),
      },
    });

    return NextResponse.json(updatedComplaint);
  } catch (error: any) {
    console.error("Update complaint error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
