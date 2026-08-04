import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { notifyPgOwners, notifyTenantUser } from "@/lib/notificationService";
import { z } from "zod";
import { addWhatsAppJob } from "@/lib/whatsappQueue";
import { buildPaymentConfirmationComponents } from "@/lib/whatsapp";
import { updateRentTotalsAndStatus } from "@/lib/rentUtils";

const paymentSchema = z.object({
  amount: z.number().positive("Amount must be greater than zero"),
  method: z.enum([
    "CASH",
    "UPI",
    "BANK_TRANSFER",
    "NEFT",
    "RTGS",
    "IMPS",
    "CREDIT_CARD",
    "DEBIT_CARD",
    "CHEQUE",
    "WALLET",
    "OTHER",
    "ONLINE"
  ]),
  status: z.enum([
    "PENDING",
    "COMPLETED",
    "FAILED",
    "CANCELLED",
    "REFUNDED"
  ]).default("COMPLETED"),
  referenceId: z.string().optional().nullable(),
  chequeNumber: z.string().optional().nullable(),
  bankName: z.string().optional().nullable(),
  chequeDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  attachmentUrl: z.string().optional().nullable(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pgId: string; rentId: string }> }
) {
  try {
    const { pgId, rentId } = await params;
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || !role) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only Owner, Manager, or the Tenant themselves can record/make payments
    let tenantProfile = null;
    
    if (role === "TENANT") {
      tenantProfile = await prisma.tenant.findUnique({
        where: { userId },
      });
      
      if (!tenantProfile) {
        return NextResponse.json({ error: "Tenant profile not found" }, { status: 404 });
      }
    } else if (role !== "SUPER_ADMIN") {
      const pgAccess = await prisma.pG.findFirst({
        where: {
          id: pgId,
          OR: [{ ownerId: userId }, { managerId: userId }],
        },
      });
      if (!pgAccess) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const body = await request.json();
    const result = paymentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const {
      amount,
      method,
      status,
      referenceId,
      chequeNumber,
      bankName,
      chequeDate,
      notes,
      attachmentUrl
    } = result.data;

    // Dynamic field validation on backend
    if (method !== "CASH" && method !== "CHEQUE") {
      if (!referenceId || referenceId.trim() === "") {
        return NextResponse.json({ error: "Transaction ID / UTR Number is required for online payments." }, { status: 400 });
      }
    }

    if (method === "CHEQUE") {
      if (!chequeNumber || chequeNumber.trim() === "") {
        return NextResponse.json({ error: "Cheque Number is required for Cheque payments." }, { status: 400 });
      }
      if (!bankName || bankName.trim() === "") {
        return NextResponse.json({ error: "Bank Name is required for Cheque payments." }, { status: 400 });
      }
      if (!chequeDate) {
        return NextResponse.json({ error: "Cheque Date is required for Cheque payments." }, { status: 400 });
      }
    }

    // Run database transaction to record payment and update Rent atomically
    const txResult = await prisma.$transaction(async (tx) => {
      const rent = await tx.rent.findUnique({
        where: { id: rentId },
        include: { tenant: true, bed: { include: { room: true } } },
      });

      if (!rent || rent.pgId !== pgId) {
        throw new Error("Rent record not found");
      }

      // Verify tenant authorization if role is TENANT
      if (role === "TENANT" && rent.tenantId !== tenantProfile?.id) {
        throw new Error("Forbidden: You can only pay your own rent");
      }

      // Validation: Payment amount cannot exceed remaining balance
      const remaining = Number(rent.remainingBalance);
      if (amount > remaining) {
        throw new Error(`Payment amount ₹${amount} exceeds the remaining balance of ₹${remaining}. Overpayments are not supported.`);
      }

      // Validation: Prevent duplicate transaction/reference number for the same PG
      if (referenceId && referenceId.trim() !== "") {
        const duplicateRef = await tx.payment.findFirst({
          where: {
            pgId,
            referenceId: referenceId.trim(),
            status: { in: ["COMPLETED", "SUCCESS", "PENDING"] }
          }
        });
        if (duplicateRef) {
          throw new Error(`A transaction with reference/UTR number "${referenceId}" has already been recorded in this property.`);
        }
      }

      const receiptNum = "RCP-" + Date.now() + Math.floor(100 + Math.random() * 900);
      const payment = await tx.payment.create({
        data: {
          tenantId: rent.tenantId,
          pgId,
          rentId,
          amount,
          method,
          status,
          referenceId: referenceId || null,
          receiptNumber: receiptNum,
          chequeNumber: chequeNumber || null,
          bankName: bankName || null,
          chequeDate: chequeDate ? new Date(chequeDate) : null,
          notes: notes || null,
          attachmentUrl: attachmentUrl || null,
          collectedById: role === "TENANT" ? null : userId,
        },
      });

      // Update Rent aggregates and status dynamically
      const updatedRent = await updateRentTotalsAndStatus(tx, rentId);

      return { payment, updatedRent, rent };
    });

    const roomNum = txResult.rent.bed?.room?.number ? `Room ${txResult.rent.bed.room.number}` : "N/A";

    notifyPgOwners(
      pgId,
      `Payment Received: ₹${amount}`,
      `Payment of ₹${amount} (${method}) recorded for ${txResult.rent.tenant.name} (${roomNum}).`,
      "RENT_PENDING"
    ).catch((e) => console.error("Notification error:", e));

    notifyTenantUser(
      txResult.rent.tenantId,
      `Payment Confirmation: ₹${amount}`,
      `Your payment of ₹${amount} via ${method} has been received. Remaining balance: ₹${txResult.updatedRent.remainingBalance}.`,
      "RENT_PENDING"
    ).catch((e) => console.error("Notification error:", e));

    // Auto-generate invoice if fully paid and not exists
    let invoice = await prisma.invoice.findUnique({
      where: { rentId },
    });

    if (!invoice && txResult.updatedRent.status === "PAID") {
      const invNum = "INV-" + txResult.updatedRent.year + String(txResult.updatedRent.month).padStart(2, "0") + "-" + txResult.updatedRent.tenantId.substring(0, 5).toUpperCase();
      try {
        invoice = await prisma.invoice.create({
          data: {
            rentId,
            invoiceNumber: invNum,
            url: `/receipts/${txResult.payment.receiptNumber}.pdf`, // mock invoice PDF path
          },
        });
      } catch (invErr) {
        console.error("Failed to auto-create invoice:", invErr);
      }
    }

    // Dispatch payment confirmation and PDF receipts if WhatsApp is active
    const whatsappConfig = await prisma.whatsAppConfig.findUnique({
      where: { pgId },
    });

    let waQueued = false;
    if (whatsappConfig && whatsappConfig.isActive && txResult.updatedRent.tenant && status === "COMPLETED") {
      try {
        const monthNames = [
          "January", "February", "March", "April", "May", "June",
          "July", "August", "September", "October", "November", "December"
        ];
        const monthName = monthNames[txResult.updatedRent.month - 1] || `${txResult.updatedRent.month}`;

        // 1. Payment confirmation template message
        const components = buildPaymentConfirmationComponents(
          txResult.updatedRent.tenant.name,
          `₹${Number(amount).toLocaleString()}`,
          method,
          monthName,
          txResult.updatedRent.year,
          txResult.payment.receiptNumber || "",
          txResult.updatedRent.pg.name
        );

        await addWhatsAppJob({
          pgId,
          tenantId: txResult.updatedRent.tenantId,
          toPhone: txResult.updatedRent.tenant.phone,
          messageType: "TEMPLATE",
          payload: {
            templateName: "payment_confirmation",
            languageCode: "en",
            components,
          },
        });

        // 2. Receipt document PDF sending
        const receiptUrl = invoice?.url || `/receipts/${txResult.payment.receiptNumber}.pdf`;
        await addWhatsAppJob({
          pgId,
          tenantId: txResult.updatedRent.tenantId,
          toPhone: txResult.updatedRent.tenant.phone,
          messageType: "RECEIPT",
          payload: {
            documentUrl: receiptUrl,
            filename: `Receipt_${txResult.payment.receiptNumber}.pdf`,
          },
        });

        waQueued = true;
      } catch (waError) {
        console.error("Failed to queue WhatsApp payment notifications:", waError);
      }
    }

    // Log Activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: "RECORD_PAYMENT",
        details: `Recorded payment of ₹${amount} via ${method} for tenant ${txResult.updatedRent.tenant.name}. Receipt: ${txResult.payment.receiptNumber}. WhatsApp Queued: ${waQueued}.`,
      },
    });

    return NextResponse.json({
      message: "Payment recorded successfully",
      payment: txResult.payment,
      rent: txResult.updatedRent,
      invoice,
      whatsAppQueued: waQueued,
    });
  } catch (error: any) {
    console.error("Record payment error:", error);
    if (
      error.message?.includes("not found") ||
      error.message?.includes("exceeds") ||
      error.message?.includes("already been recorded") ||
      error.message?.includes("Forbidden")
    ) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

