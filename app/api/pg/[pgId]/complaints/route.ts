import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const updateComplaintSchema = z.object({
  status: z.enum(["NEW", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "CLOSED", "REJECTED", "CANCELLED"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  assignedTo: z.string().nullable().optional(),
  internalNotes: z.string().nullable().optional(),
  resolutionNotes: z.string().nullable().optional(),
  resolutionImages: z.array(z.string()).optional(),
  timelineAction: z.string().optional(),
  timelineRemarks: z.string().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "STAFF" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get("status");
    const categoryFilter = searchParams.get("category");
    const priorityFilter = searchParams.get("priority");
    const searchQuery = searchParams.get("search");

    const queryFilter: any = {};

    if (pgId !== "all") {
      queryFilter.pgId = pgId;
    } else if (role !== "SUPER_ADMIN") {
      // Landlord/Manager viewing all PGs owned
      const ownedPgs = await prisma.pG.findMany({
        where: {
          OR: [{ ownerId: userId }, { managerId: userId }, { staff: { some: { userId } } }],
        },
        select: { id: true },
      });
      queryFilter.pgId = { in: ownedPgs.map((p) => p.id) };
    }

    if (statusFilter && statusFilter !== "ALL") {
      queryFilter.status = statusFilter;
    }

    if (categoryFilter && categoryFilter !== "ALL") {
      queryFilter.categoryName = categoryFilter;
    }

    if (priorityFilter && priorityFilter !== "ALL") {
      queryFilter.priority = priorityFilter;
    }

    if (searchQuery && searchQuery.trim()) {
      const s = searchQuery.trim();
      queryFilter.OR = [
        { complaintNumber: { contains: s, mode: "insensitive" } },
        { title: { contains: s, mode: "insensitive" } },
        { description: { contains: s, mode: "insensitive" } },
        { roomNumber: { contains: s, mode: "insensitive" } },
        { residentName: { contains: s, mode: "insensitive" } },
        { mobileNumber: { contains: s, mode: "insensitive" } },
      ];
    }

    const complaints = await prisma.complaint.findMany({
      where: queryFilter,
      include: {
        images: true,
        timeline: {
          orderBy: { createdAt: "asc" },
        },
        category: true,
        pg: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Compute metrics breakdown
    const allPgFilter = pgId === "all" ? queryFilter.pgId : pgId;
    const baseWhere = typeof allPgFilter === "object" ? { pgId: allPgFilter } : { pgId: allPgFilter };

    const totalCount = await prisma.complaint.count({ where: baseWhere });
    const newCount = await prisma.complaint.count({ where: { ...baseWhere, status: "NEW" } });
    const assignedCount = await prisma.complaint.count({ where: { ...baseWhere, status: "ASSIGNED" } });
    const inProgressCount = await prisma.complaint.count({ where: { ...baseWhere, status: "IN_PROGRESS" } });
    const resolvedCount = await prisma.complaint.count({ where: { ...baseWhere, status: "RESOLVED" } });
    const closedCount = await prisma.complaint.count({ where: { ...baseWhere, status: "CLOSED" } });
    const highPriorityCount = await prisma.complaint.count({ where: { ...baseWhere, priority: "HIGH" } });

    // Calculate Average Resolution Time
    const resolvedComplaints = await prisma.complaint.findMany({
      where: { ...baseWhere, resolvedAt: { not: null } },
      select: { createdAt: true, resolvedAt: true },
    });

    let avgResolutionHours = 0;
    if (resolvedComplaints.length > 0) {
      const totalMs = resolvedComplaints.reduce((acc, curr) => {
        if (curr.resolvedAt) {
          return acc + (new Date(curr.resolvedAt).getTime() - new Date(curr.createdAt).getTime());
        }
        return acc;
      }, 0);
      avgResolutionHours = Math.round((totalMs / resolvedComplaints.length) / (1000 * 60 * 60));
    }

    return NextResponse.json({
      complaints,
      summary: {
        total: totalCount,
        new: newCount,
        assigned: assignedCount,
        inProgress: inProgressCount,
        resolved: resolvedCount,
        closed: closedCount,
        highPriority: highPriorityCount,
        avgResolutionHours,
      },
    });
  } catch (error: any) {
    console.error("Fetch complaints error:", error);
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
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const complaintId = searchParams.get("complaintId");

    if (!complaintId) {
      return NextResponse.json({ error: "Complaint ID is required" }, { status: 400 });
    }

    const existingComplaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
    });

    if (!existingComplaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    const body = await request.json();
    const result = updateComplaintSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    const {
      status,
      priority,
      assignedTo,
      internalNotes,
      resolutionNotes,
      resolutionImages,
      timelineAction,
      timelineRemarks,
    } = result.data;

    // Fetch user name for timeline actor
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, role: true },
    });

    const actorName = user ? `${user.name} (${user.role})` : "Admin";

    const updateData: any = {};
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (assignedTo !== undefined) updateData.assignedTo = assignedTo;
    if (internalNotes !== undefined) updateData.internalNotes = internalNotes;
    if (resolutionNotes !== undefined) updateData.resolutionNotes = resolutionNotes;

    if (status === "RESOLVED" && !existingComplaint.resolvedAt) {
      updateData.resolvedAt = new Date();
    }
    if (status === "CLOSED" && !existingComplaint.closedAt) {
      updateData.closedAt = new Date();
    }

    // Determine Timeline Action
    let actionText = timelineAction || "Status Updated";
    if (status && status !== existingComplaint.status) {
      actionText = `Status changed to ${status}`;
    } else if (assignedTo && assignedTo !== existingComplaint.assignedTo) {
      actionText = `Assigned to ${assignedTo}`;
    } else if (resolutionNotes) {
      actionText = "Resolution Notes Added";
    } else if (internalNotes) {
      actionText = "Internal Note Added";
    }

    const updatedComplaint = await prisma.complaint.update({
      where: { id: complaintId },
      data: {
        ...updateData,
        timeline: {
          create: {
            action: actionText,
            remarks: timelineRemarks || resolutionNotes || internalNotes || `Updated complaint state`,
            createdBy: actorName,
          },
        },
        ...(resolutionImages && resolutionImages.length > 0
          ? {
              images: {
                create: resolutionImages.map((url) => ({
                  imageUrl: url,
                  type: "RESOLUTION",
                })),
              },
            }
          : {}),
      },
      include: {
        images: true,
        timeline: { orderBy: { createdAt: "asc" } },
        category: true,
        pg: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(updatedComplaint);
  } catch (error: any) {
    console.error("Update complaint error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
