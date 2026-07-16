import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";
import { addWhatsAppJob } from "@/lib/whatsappQueue";
import { buildPaymentConfirmationComponents } from "@/lib/whatsapp";

const paymentSchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  method: z.enum(["UPI", "CASH", "BANK_TRANSFER", "ONLINE"]),
  referenceId: z.string().optional(),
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

    const { amount, method, referenceId } = result.data;

    // Fetch the rent sheet details
    const rent = await prisma.rent.findUnique({
      where: { id: rentId },
      include: { tenant: true, pg: true },
    });

    if (!rent || rent.pgId !== pgId) {
      return NextResponse.json({ error: "Rent record not found" }, { status: 404 });
    }

    // Verify tenant authorization if role is TENANT
    if (role === "TENANT" && rent.tenantId !== tenantProfile?.id) {
      return NextResponse.json({ error: "Forbidden: You can only pay your own rent" }, { status: 403 });
    }

    // Create the Payment record
    const receiptNum = "RCP-" + Date.now() + Math.floor(100 + Math.random() * 900);
    const payment = await prisma.payment.create({
      data: {
        tenantId: rent.tenantId,
        pgId,
        rentId,
        amount,
        method,
        referenceId,
        status: "SUCCESS",
        receiptNumber: receiptNum,
      },
    });

    // Calculate total payments made on this rent item
    const allRentPayments = await prisma.payment.findMany({
      where: { rentId, status: "SUCCESS" },
    });

    const totalPaid = allRentPayments.reduce(
      (sum: number, p: { amount: { toNumber: () => number } }) => sum + p.amount.toNumber(),
      0
    );
    let newStatus = "UNPAID";

    if (totalPaid >= rent.totalAmount.toNumber()) {
      newStatus = "PAID";
    } else if (totalPaid > 0) {
      newStatus = "PARTIAL";
    }

    // Update Rent sheet status
    await prisma.rent.update({
      where: { id: rentId },
      data: { status: newStatus },
    });

    // Auto-generate invoice if not exists
    let invoice = await prisma.invoice.findUnique({
      where: { rentId },
    });

    if (!invoice && newStatus === "PAID") {
      const invNum = "INV-" + rent.year + String(rent.month).padStart(2, "0") + "-" + rent.tenantId.substring(0, 5).toUpperCase();
      invoice = await prisma.invoice.create({
        data: {
          rentId,
          invoiceNumber: invNum,
          url: `/receipts/${receiptNum}.pdf`, // mock invoice PDF path
        },
      });
    }

    // Dispatch payment confirmation and PDF receipts if WhatsApp is active
    const whatsappConfig = await prisma.whatsAppConfig.findUnique({
      where: { pgId },
    });

    let waQueued = false;
    if (whatsappConfig && whatsappConfig.isActive && rent.tenant) {
      try {
        const monthNames = [
          "January", "February", "March", "April", "May", "June",
          "July", "August", "September", "October", "November", "December"
        ];
        const monthName = monthNames[rent.month - 1] || `${rent.month}`;

        // 1. Payment confirmation template message
        const components = buildPaymentConfirmationComponents(
          rent.tenant.name,
          `₹${Number(amount).toLocaleString()}`,
          method,
          monthName,
          rent.year,
          receiptNum,
          rent.pg.name
        );

        await addWhatsAppJob({
          pgId,
          tenantId: rent.tenantId,
          toPhone: rent.tenant.phone,
          messageType: "TEMPLATE",
          payload: {
            templateName: "payment_confirmation",
            languageCode: "en",
            components,
          },
        });

        // 2. Receipt document PDF sending
        const receiptUrl = invoice?.url || `/receipts/${receiptNum}.pdf`;
        await addWhatsAppJob({
          pgId,
          tenantId: rent.tenantId,
          toPhone: rent.tenant.phone,
          messageType: "RECEIPT",
          payload: {
            documentUrl: receiptUrl,
            filename: `Receipt_${receiptNum}.pdf`,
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
        details: `Recorded payment of ₹${amount} via ${method} for tenant ${rent.tenant.name} (${rent.tenant.email}). Receipt: ${receiptNum}. WhatsApp Queued: ${waQueued}.`,
      },
    });

    return NextResponse.json({
      message: "Payment recorded successfully",
      payment,
      rentStatus: newStatus,
      invoice,
      whatsAppQueued: waQueued,
    });
  } catch (error: any) {
    console.error("Record payment error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
