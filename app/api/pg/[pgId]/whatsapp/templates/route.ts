import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pgId: string }> }
) {
  try {
    const { pgId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || (role !== "PG_OWNER" && role !== "MANAGER" && role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Owner, Manager or Admin privileges required" }, { status: 403 });
    }

    // Verify access and check feature flags
    const pgAccess = await prisma.pG.findUnique({
      where: { id: pgId },
    });

    if (!pgAccess) {
      return NextResponse.json({ error: "PG property not found" }, { status: 404 });
    }

    if (role !== "SUPER_ADMIN") {
      const isOwnerOrManager = pgAccess.ownerId === userId || pgAccess.managerId === userId;
      if (!isOwnerOrManager) {
        return NextResponse.json({ error: "Access Denied" }, { status: 403 });
      }
      if (!pgAccess.allowedFeatures.includes("WHATSAPP")) {
        return NextResponse.json({ error: "WhatsApp feature is disabled for this property" }, { status: 403 });
      }
    }

    // We define pre-approved system templates that owners can configure or select.
    // In production, these templates are registered and approved in the Meta App Dashboard.
    const systemTemplates = [
      {
        name: "rent_reminder",
        language: "en",
        category: "UTILITY",
        description: "Reminder template sent to tenants for unpaid monthly rents.",
        headerType: "TEXT",
        headerText: "{{PG_NAME}} Due Notice",
        bodyText: "Dear {{1}}, your rent invoice for the month of {{2}} {{3}} is pending. Total amount due is ₹{{4}} with a due date of {{5}}. Please clear the dues to avoid late fees. Thank you, {{6}}.",
        variables: [
          "Tenant Name",
          "Rent Month Name",
          "Rent Year",
          "Total Due Amount",
          "Payment Due Date",
          "PG Property Name",
        ],
      },
      {
        name: "payment_confirmation",
        language: "en",
        category: "UTILITY",
        description: "Receipt template sent to tenants automatically upon SUCCESS payment capture.",
        headerType: "TEXT",
        headerText: "Payment Confirmation",
        bodyText: "Dear {{1}}, we have successfully received your payment of ₹{{2}} via {{3}} for the rent of {{4}} {{5}}. Your receipt number is {{6}}. Thank you, {{7}}.",
        variables: [
          "Tenant Name",
          "Payment Amount",
          "Payment Method",
          "Rent Month Name",
          "Rent Year",
          "Receipt Number",
          "PG Property Name",
        ],
      },
    ];

    return NextResponse.json(systemTemplates);
  } catch (error: any) {
    console.error("Fetch WhatsApp templates error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
