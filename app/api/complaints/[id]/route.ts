import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const complaint = await prisma.complaint.findUnique({
      where: { id },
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
            address: true,
            phone: true,
          },
        },
      },
    });

    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    return NextResponse.json(complaint);
  } catch (error: any) {
    console.error("Fetch single complaint error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    await prisma.complaint.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Complaint ticket deleted" });
  } catch (error: any) {
    console.error("Delete complaint error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const existingComplaint = await prisma.complaint.findUnique({
      where: { id },
    });

    if (!existingComplaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    const body = await request.json();
    const {
      roomNumber,
      residentName,
      mobileNumber,
      categoryId,
      categoryName,
      title,
      description,
      priority,
      preferredVisitTime,
      status,
      internalNotes,
      resolutionNotes,
    } = body;

    let finalCategoryId = categoryId !== undefined ? categoryId : existingComplaint.categoryId;
    let finalCategoryName = categoryName !== undefined ? categoryName : existingComplaint.categoryName;

    if (categoryId) {
      const cat = await prisma.complaintCategory.findUnique({
        where: { id: categoryId },
      });
      if (cat) {
        finalCategoryName = cat.name;
      }
    } else if (categoryName) {
      const cat = await prisma.complaintCategory.findUnique({
        where: { name: categoryName },
      });
      if (cat) {
        finalCategoryId = cat.id;
      }
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, role: true },
    });
    const actorName = user ? `${user.name} (${user.role})` : "Admin";

    const updateData: any = {};
    if (roomNumber !== undefined) updateData.roomNumber = roomNumber;
    if (residentName !== undefined) updateData.residentName = residentName;
    if (mobileNumber !== undefined) updateData.mobileNumber = mobileNumber;
    if (finalCategoryId !== undefined) updateData.categoryId = finalCategoryId;
    if (finalCategoryName !== undefined) updateData.categoryName = finalCategoryName;
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (priority !== undefined) updateData.priority = priority;
    if (preferredVisitTime !== undefined) updateData.preferredVisitTime = preferredVisitTime;
    if (status !== undefined) updateData.status = status;
    if (internalNotes !== undefined) updateData.internalNotes = internalNotes;
    if (resolutionNotes !== undefined) updateData.resolutionNotes = resolutionNotes;

    if (status === "RESOLVED" && !existingComplaint.resolvedAt) {
      updateData.resolvedAt = new Date();
    }
    if (status === "CLOSED" && !existingComplaint.closedAt) {
      updateData.closedAt = new Date();
    }

    const updatedComplaint = await prisma.complaint.update({
      where: { id },
      data: {
        ...updateData,
        timeline: {
          create: {
            action: "Complaint Updated",
            remarks: "Complaint details updated by administrator",
            createdBy: actorName,
          },
        },
      },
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
            address: true,
            phone: true,
          },
        },
      },
    });

    return NextResponse.json(updatedComplaint);
  } catch (error: any) {
    console.error("Update complaint error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

