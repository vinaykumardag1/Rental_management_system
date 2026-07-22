import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const tenantSubmissionSchema = z.object({
  name: z.string().min(2, "Full Name is required"),
  email: z.string().email("Invalid email format"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  fatherName: z.string().min(2, "Father Name is required"),
  dob: z.string().optional(),
  gender: z.string().optional(),
  address: z.string().min(5, "Address is required"),
  emergencyContact: z.string().min(10, "Emergency contact must be valid phone"),
  occupation: z.string().optional(),
  company: z.string().optional(),
  bloodGroup: z.string().optional(),
  vehicleNum: z.string().optional(),
  aadhaarNum: z.string().min(12, "Aadhaar must be 12 digits").optional(),
  panNum: z.string().optional(),
  passportNum: z.string().optional(),
  joiningDate: z.string().optional(),
  roomId: z.string().optional(),
  roomNumber: z.string().optional(),
  consentAccepted: z.boolean().optional(),
  documents: z.object({
    aadhaarFront: z.string().optional(),
    aadhaarBack: z.string().optional(),
    panCard: z.string().optional(),
    passport: z.string().optional(),
    photo: z.string().optional(),
    signature: z.string().optional(),
  }).optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;

    const registration = await prisma.registration.findUnique({
      where: { code },
      include: {
        pg: {
          select: {
            id: true,
            name: true,
            address: true,
            phone: true,
            foodCharges: true,
            electricityRate: true,
            waterRate: true,
            maintenanceRate: true,
            depositAmount: true,
            settings: true,
          },
        },
      },
    });

    if (!registration) {
      return NextResponse.json({ error: "Invalid registration link or code" }, { status: 404 });
    }

    if (registration.status !== "PENDING_APPROVAL") {
      return NextResponse.json({ error: "This registration link has already been used or closed" }, { status: 400 });
    }

    return NextResponse.json({
      registrationId: registration.id,
      pg: registration.pg,
      status: registration.status,
    });
  } catch (error: any) {
    console.error("Public registration fetch error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;

    const registration = await prisma.registration.findUnique({
      where: { code },
    });

    if (!registration) {
      return NextResponse.json({ error: "Invalid registration link or code" }, { status: 404 });
    }

    if (registration.status !== "PENDING_APPROVAL") {
      return NextResponse.json({ error: "This registration link is no longer active" }, { status: 400 });
    }

    const body = await request.json();
    const result = tenantSubmissionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const submissionData = result.data;
    const { documents, ...tenantDetails } = submissionData;

    // Save submitted details back to the Registration record and update status
    const updatedRegistration = await prisma.registration.update({
      where: { code },
      data: {
        tenantDetails: tenantDetails as any,
        documents: (documents || {}) as any,
      },
    });

    return NextResponse.json({
      message: "Your registration details have been submitted successfully. Please wait for the PG owner's approval.",
      registrationId: updatedRegistration.id,
    });
  } catch (error: any) {
    console.error("Public registration submission error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
