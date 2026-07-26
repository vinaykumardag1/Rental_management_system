import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendMail } from "@/lib/mail";
import { addWhatsAppJob } from "@/lib/whatsappQueue";
import { buildRentReminderComponents } from "@/lib/whatsapp";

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

    // Verify user has access to this PG
    if (role !== "SUPER_ADMIN") {
      const access = await prisma.pG.findFirst({
        where: {
          id: pgId,
          OR: [
            { ownerId: userId },
            { managerId: userId },
            { staff: { some: { userId } } },
          ],
        },
      });

      if (!access) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }
    }

    // Fetch the rent ledger, tenant, room, and PG info
    const rent = await prisma.rent.findUnique({
      where: { id: rentId, pgId },
      include: {
        tenant: true,
        bed: {
          include: {
            room: true,
          },
        },
        pg: {
          include: {
            settings: true,
          },
        },
      },
    });

    if (!rent) {
      return NextResponse.json({ error: "Rent ledger not found" }, { status: 404 });
    }

    const tenant = rent.tenant;
    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found on this rent ledger" }, { status: 404 });
    }

    // Read reminder type from body (email, whatsapp, both)
    let reminderType = "email";
    try {
      const body = await request.clone().json();
      if (body && body.type) {
        reminderType = body.type;
      }
    } catch (e) {
      // Body may be empty
    }

    const isEmailRequired = reminderType === "email" || reminderType === "both";
    const isWhatsappRequired = reminderType === "whatsapp" || reminderType === "both" || reminderType === "ai_whatsapp";

    // Retrieve custom SMTP config for this PG
    const settings = rent.pg.settings;
    const smtpHost = settings.find((s) => s.key === "SMTP_HOST")?.value;
    const smtpPort = settings.find((s) => s.key === "SMTP_PORT")?.value;
    const smtpUser = settings.find((s) => s.key === "SMTP_USER")?.value;
    const smtpPass = settings.find((s) => s.key === "SMTP_PASS")?.value;
    const smtpFrom = settings.find((s) => s.key === "SMTP_FROM")?.value;

    const hasCustomSmtp = smtpHost && smtpUser && smtpPass;
    const hasEnvSmtp = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

    if (isEmailRequired) {
      if (!tenant.email || tenant.email.trim() === "") {
        return NextResponse.json({ error: "Tenant does not have a registered email address" }, { status: 400 });
      }

      if (!hasCustomSmtp && !hasEnvSmtp) {
        return NextResponse.json(
          { error: "Email settings are not configured. Admin must set up SMTP details for this PG account." },
          { status: 400 }
        );
      }
    }

    if (isWhatsappRequired) {
      if (!tenant.phone || tenant.phone.trim() === "") {
        return NextResponse.json({ error: "Tenant does not have a registered phone number" }, { status: 400 });
      }
    }

    const smtpConfig = hasCustomSmtp ? {
      host: smtpHost,
      port: Number(smtpPort) || 587,
      user: smtpUser,
      pass: smtpPass,
      from: smtpFrom || `"Management - ${rent.pg.name}" <${smtpUser}>`,
    } : null;

    // Formatting date and months
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const monthName = monthNames[rent.month - 1] || `${rent.month}`;
    const dueDateString = new Date(rent.dueDate).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
        <div style="text-align: center; border-bottom: 2px solid #6366f1; padding-bottom: 15px; margin-bottom: 20px;">
          <h1 style="color: #6366f1; margin: 0; font-size: 24px;">${rent.pg.name}</h1>
          <p style="font-size: 13px; color: #64748b; margin: 5px 0 0 0;">${rent.pg.address}</p>
          <p style="font-size: 13px; color: #64748b; margin: 2px 0 0 0;">Phone: ${rent.pg.phone}</p>
        </div>
        
        <p>Dear <strong>${tenant.name}</strong>,</p>
        <p>This is a friendly reminder that your rent invoice for the month of <strong>${monthName} ${rent.year}</strong> is pending payment. Please find the itemized details of your invoice below.</p>
        
        <h3 style="color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-top: 25px;">Rent Invoice Summary</h3>
        <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
          <thead>
            <tr style="background-color: #f8fafc;">
              <th style="text-align: left; padding: 10px; border-bottom: 1px solid #e2e8f0; color: #475569;">Description</th>
              <th style="text-align: right; padding: 10px; border-bottom: 1px solid #e2e8f0; color: #475569;">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">Base Rent (Room: ${rent.bed?.room?.number || "N/A"}, Bed: ${rent.bed?.number || "N/A"})</td>
              <td style="text-align: right; padding: 10px; border-bottom: 1px solid #f1f5f9;">₹${Number(rent.rentAmount).toLocaleString()}</td>
            </tr>
            ${Number(rent.foodAmount) > 0 ? `
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">Food Charges</td>
              <td style="text-align: right; padding: 10px; border-bottom: 1px solid #f1f5f9;">₹${Number(rent.foodAmount).toLocaleString()}</td>
            </tr>` : ""}
            ${Number(rent.electricityAmount) > 0 ? `
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">Electricity Charges</td>
              <td style="text-align: right; padding: 10px; border-bottom: 1px solid #f1f5f9;">₹${Number(rent.electricityAmount).toLocaleString()}</td>
            </tr>` : ""}
            ${Number(rent.waterAmount) > 0 ? `
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">Water Charges</td>
              <td style="text-align: right; padding: 10px; border-bottom: 1px solid #f1f5f9;">₹${Number(rent.waterAmount).toLocaleString()}</td>
            </tr>` : ""}
            ${Number(rent.maintenanceAmount) > 0 ? `
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">Maintenance Charges</td>
              <td style="text-align: right; padding: 10px; border-bottom: 1px solid #f1f5f9;">₹${Number(rent.maintenanceAmount).toLocaleString()}</td>
            </tr>` : ""}
            ${Number(rent.laundryAmount) > 0 ? `
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">Laundry Charges</td>
              <td style="text-align: right; padding: 10px; border-bottom: 1px solid #f1f5f9;">₹${Number(rent.laundryAmount).toLocaleString()}</td>
            </tr>` : ""}
            ${Number(rent.parkingAmount) > 0 ? `
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">Parking Charges</td>
              <td style="text-align: right; padding: 10px; border-bottom: 1px solid #f1f5f9;">₹${Number(rent.parkingAmount).toLocaleString()}</td>
            </tr>` : ""}
            ${Number(rent.lateFee) > 0 ? `
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9; color: #ef4444;">Late Fee</td>
              <td style="text-align: right; padding: 10px; border-bottom: 1px solid #f1f5f9; color: #ef4444;">₹${Number(rent.lateFee).toLocaleString()}</td>
            </tr>` : ""}
            ${Number(rent.prevBalance) > 0 ? `
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">Previous Arrears</td>
              <td style="text-align: right; padding: 10px; border-bottom: 1px solid #f1f5f9;">₹${Number(rent.prevBalance).toLocaleString()}</td>
            </tr>` : ""}
            <tr style="font-weight: bold; font-size: 16px; background-color: #f8fafc;">
              <td style="padding: 12px; border-top: 2px solid #e2e8f0; color: #1e293b;">Total Amount Due</td>
              <td style="text-align: right; padding: 12px; border-top: 2px solid #e2e8f0; color: #ef4444;">₹${Number(rent.totalAmount).toLocaleString()}</td>
            </tr>
          </tbody>
        </table>
        
        <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 12px; margin: 20px 0; border-radius: 6px;">
          <p style="margin: 0; font-size: 14px; color: #991b1b; font-weight: bold;">
            Payment Due Date: ${dueDateString}
          </p>
        </div>
        
        <p>Please clear the due amount using any of the available payment options on your RentPGMS portal, or contact the PG counter directly to pay via UPI/Cash.</p>
        
        <p style="margin-top: 30px;">Thank you for choosing to stay with us!</p>
        <p style="margin-bottom: 0;">Warm regards,</p>
        <p style="margin-top: 5px; font-weight: bold; color: #6366f1;">Management, ${rent.pg.name}</p>
        
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 30px;" stroke-linecap="round" />
        <p style="font-size: 11px; color: #94a3b8; text-align: center; margin: 0;">This is an automated notification dispatched via RentPGMS on behalf of ${rent.pg.name}. Do not reply directly to this email.</p>
      </div>
    `;

    const whatsappConfig = await prisma.whatsAppConfig.findUnique({
      where: { pgId },
    });

    if ((reminderType === "whatsapp" || reminderType === "both" || reminderType === "ai_whatsapp") && (!whatsappConfig || !whatsappConfig.isActive)) {
      if (reminderType === "whatsapp" || reminderType === "ai_whatsapp") {
        return NextResponse.json(
          { error: "WhatsApp integration is not active or configured for this property." },
          { status: 400 }
        );
      }
      // If "both", fallback to email only
      reminderType = "email";
    }

    let emailSent = false;
    let whatsappSent = false;
    let errorDetails = "";

    // 1. Dispatch Email
    if (reminderType === "email" || reminderType === "both") {
      const emailResult = await sendMail({
        to: tenant.email,
        subject: `Rent Reminder for ${monthName} ${rent.year} - Room ${rent.bed?.room?.number || "N/A"}`,
        html: emailHtml,
        smtpConfig,
      });
      if (emailResult.success) {
        emailSent = true;
      } else {
        errorDetails += "Email delivery failed. ";
      }
    }

    // 2. Dispatch WhatsApp
    if ((reminderType === "whatsapp" || reminderType === "both") && whatsappConfig && whatsappConfig.isActive) {
      try {
        const components = buildRentReminderComponents(
          tenant.name,
          monthName,
          rent.year,
          `₹${Number(rent.totalAmount).toLocaleString()}`,
          dueDateString,
          rent.pg.name
        );

        await addWhatsAppJob({
          pgId,
          tenantId: tenant.id,
          toPhone: tenant.phone,
          messageType: "TEMPLATE",
          payload: {
            templateName: "rent_reminder",
            languageCode: "en",
            components,
          },
        });
        whatsappSent = true;
      } catch (err: any) {
        console.error("WhatsApp queue error:", err);
        errorDetails += `WhatsApp queuing failed: ${err.message}. `;
      }
    }

    // 3. Dispatch AI WhatsApp Custom Text message
    if (reminderType === "ai_whatsapp" && whatsappConfig && whatsappConfig.isActive) {
      try {
        const aiMessage = `Hello *${tenant.name}*! 👋\n\nThis is your friendly AI Assistant from *${rent.pg.name}*. 🤖\n\nI hope you're having a great day! This is a gentle reminder that your rent of *₹${Number(rent.totalAmount).toLocaleString()}* for *${monthName} ${rent.year}* is pending.\n\n📅 *Due Date:* ${dueDateString}\n\nCould you please take a moment to settle it? If you have already paid, please ignore this or send us the transaction details. Thank you! 🙏`;

        await addWhatsAppJob({
          pgId,
          tenantId: tenant.id,
          toPhone: tenant.phone,
          messageType: "TEXT",
          payload: {
            text: aiMessage,
          },
        });
        whatsappSent = true;
      } catch (err: any) {
        console.error("AI WhatsApp queue error:", err);
        errorDetails += `AI WhatsApp queuing failed: ${err.message}. `;
      }
    }

    if (!emailSent && !whatsappSent) {
      return NextResponse.json({
        error: "Failed to dispatch reminder on any requested channels.",
        details: errorDetails
      }, { status: 502 });
    }

    const channels = [];
    if (emailSent) channels.push("email");
    if (whatsappSent) channels.push("whatsapp");

    // Log Activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: "SEND_RENT_REMINDER",
        details: `Sent rent reminder (${channels.join("+")}) for ${monthName} ${rent.year} to tenant ${tenant.name} (${tenant.email || ""}/${tenant.phone}). Total: ₹${rent.totalAmount}`,
      },
    });

    return NextResponse.json({
      message: `Rent reminder dispatched successfully via ${channels.join(" and ")}`,
      success: true,
      emailSent,
      whatsappSent,
      channels,
      tenant

    });

  } catch (error: any) {
    console.error("Send rent reminder error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
