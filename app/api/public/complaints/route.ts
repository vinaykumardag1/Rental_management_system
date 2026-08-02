import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const publicComplaintSchema = z.object({
  propertyId: z.string().min(1, "Property ID is required"),
  branchId: z.string().optional().nullable(),
  building: z.string().optional().nullable(),
  floor: z.string().optional().nullable(),
  roomNumber: z.string().min(1, "Room Number is required"),
  residentName: z.string().optional().nullable(),
  mobileNumber: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  categoryName: z.string().min(1, "Category is required"),
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(5, "Description must be at least 5 characters"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  preferredVisitTime: z.string().optional().nullable(),
  images: z.array(z.string()).optional().default([]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = publicComplaintSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map((issue) => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const {
      propertyId,
      branchId,
      building,
      floor,
      roomNumber,
      residentName,
      mobileNumber,
      categoryId,
      categoryName,
      title,
      description,
      priority,
      preferredVisitTime,
      images,
    } = result.data;

    // 1. Verify property exists
    const pg = await prisma.pG.findUnique({
      where: { id: propertyId },
      select: { id: true, name: true, ownerId: true, managerId: true },
    });

    if (!pg) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }

    // 1.5 Rate Limiting Check (Dynamic MAX_COMPLAINTS_PER_DAY setting)
    const limitSetting = await prisma.settings.findUnique({
      where: {
        pgId_key: {
          pgId: propertyId,
          key: "MAX_COMPLAINTS_PER_DAY",
        },
      },
    });

    const maxComplaintsPerDay = limitSetting && !isNaN(parseInt(limitSetting.value, 10))
      ? parseInt(limitSetting.value, 10)
      : 10;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const complaintsCountToday = await prisma.complaint.count({
      where: {
        pgId: propertyId,
        createdAt: {
          gte: startOfToday,
          lte: endOfToday,
        },
      },
    });

    if (complaintsCountToday >= maxComplaintsPerDay) {
      return NextResponse.json(
        { error: `The daily complaint submission limit (${maxComplaintsPerDay}) for this property has been reached. Please contact property staff directly.` },
        { status: 429 }
      );
    }


    // 2. Resolve or verify Category ID
    let finalCategoryId = categoryId;
    let finalCategoryName = categoryName;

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

    // 3. Generate collision-resistant unique Complaint Number (CMP-2026-XXXXXX)
    const currentYear = new Date().getFullYear();
    const count = await prisma.complaint.count();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const complaintNumber = `CMP-${currentYear}-${String(count + 1).padStart(4, "0")}-${randomSuffix}`;

    // 4. Create Complaint Record
    const complaint = await prisma.complaint.create({
      data: {
        complaintNumber,
        pgId: propertyId,
        branchId: branchId || null,
        building: building || null,
        floor: floor || null,
        roomNumber,
        residentName: residentName?.trim() || "Anonymous Resident",
        mobileNumber: mobileNumber?.trim() || null,
        categoryId: finalCategoryId || null,
        categoryName: finalCategoryName,
        title: title.trim(),
        description: description.trim(),
        priority,
        status: "NEW",
        preferredVisitTime: preferredVisitTime?.trim() || null,
        images: {
          create: images.map((url) => ({
            imageUrl: url,
            type: "SUBMISSION",
          })),
        },
        timeline: {
          create: {
            action: "Complaint Created",
            remarks: `Submitted via Public QR Code Portal for Room ${roomNumber}`,
            createdBy: residentName?.trim() || "Resident",
          },
        },
      },
      include: {
        images: true,
        timeline: true,
      },
    });

    // 5. Notify PG Owner / Manager
    const notifyUserIds = [pg.ownerId, pg.managerId].filter(Boolean) as string[];
    for (const uId of notifyUserIds) {
      await prisma.notification.create({
        data: {
          userId: uId,
          title: `New Complaint #${complaintNumber}`,
          message: `Room ${roomNumber} (${finalCategoryName}): ${title}`,
          type: "COMPLAINT",
        },
      }).catch((err) => console.error("Notification creation error:", err));
    }

    return NextResponse.json(
      {
        success: true,
        message: "We have received your complaint. Our team will resolve it as soon as possible.",
        complaint: {
          id: complaint.id,
          complaintNumber: complaint.complaintNumber,
          roomNumber: complaint.roomNumber,
          title: complaint.title,
          categoryName: complaint.categoryName,
          status: complaint.status,
          createdAt: complaint.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Public complaint submission error:", error);
    return NextResponse.json(
      { error: "Failed to process complaint submission." },
      { status: 500 }
    );
  }
}
