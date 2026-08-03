import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { notifySuperAdmins } from "@/lib/notificationService";
import { z } from "zod";

const ownerComplaintSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(5, "Description must be at least 5 characters"),
});

export async function POST(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized: Owners and Managers only" }, { status: 401 });
    }

    const body = await request.json();
    const result = ownerComplaintSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map((issue) => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const { title, description } = result.data;

    // Generate a unique complaint number
    const currentYear = new Date().getFullYear();
    const count = await prisma.adminComplaint.count();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const complaintNumber = `OWN-CMP-${currentYear}-${String(count + 1).padStart(4, "0")}-${randomSuffix}`;

    const complaint = await prisma.adminComplaint.create({
      data: {
        complaintNumber,
        ownerId: userId,
        title: title.trim(),
        description: description.trim(),
        status: "NEW",
      },
      include: {
        owner: {
          select: { name: true, email: true },
        },
      },
    });

    // Notify Super Admins
    notifySuperAdmins(
      `New Support Ticket #${complaintNumber}`,
      `PG Owner ${complaint.owner.name} submitted ticket: "${title.trim()}"`,
      "COMPLAINT"
    ).catch((e) => console.error("Error notifying super admins:", e));

    return NextResponse.json({ success: true, complaint }, { status: 201 });
  } catch (error: any) {
    console.error("Owner support complaint submission error:", error);
    return NextResponse.json({ error: "Failed to submit support request" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const complaints = await prisma.adminComplaint.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, complaints });
  } catch (error: any) {
    console.error("Owner support complaints fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch support requests" }, { status: 500 });
  }
}
