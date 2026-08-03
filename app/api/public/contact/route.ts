import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendMail } from "@/lib/mail";
import { notifySuperAdmins } from "@/lib/notificationService";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, propertyName, city, planInterest, message } = body;

    // Validate mandatory fields
    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Full Name is required." }, { status: 400 });
    }
    if (!phone || !phone.trim()) {
      return NextResponse.json({ error: "Phone number is required." }, { status: 400 });
    }
    if (!email || !email.trim()) {
      return NextResponse.json({ error: "Email address is required." }, { status: 400 });
    }

    // Save lead to database
    const inquiry = await prisma.clientInquiry.create({
      data: {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        propertyName: propertyName?.trim() || null,
        city: city?.trim() || null,
        planInterest: planInterest?.trim() || "General Inquiry",
        message: message?.trim() || null,
        status: "NEW",
      },
    });

    // Notify Super Admins in App
    notifySuperAdmins(
      `New Lead Inquiry: ${inquiry.name}`,
      `New lead ${inquiry.name} (${inquiry.phone}) interested in ${inquiry.planInterest} for property ${inquiry.propertyName || "N/A"}.`,
      "LEAD"
    ).catch((err) => console.error("Error creating lead notification:", err));

    // Send email notification to Admin
    const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_FROM?.match(/<([^>]+)>/)?.[1] || "admin@rentpgms.com";
    
    const adminHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; padding: 24px; background-color: #ffffff;">
        <h2 style="color: #4f46e5; margin-top: 0;">🚀 New Client Lead Inquiry Received</h2>
        <p style="font-size: 15px; color: #374151;">A new client has submitted their details on the landing page and is waiting for a call:</p>
        
        <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
          <tr style="background-color: #f9fafb;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #e5e7eb; width: 140px;">Client Name:</td>
            <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;">${inquiry.name}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #e5e7eb;">Phone Number:</td>
            <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;"><a href="tel:${inquiry.phone}" style="color: #2563eb; font-weight: bold;">${inquiry.phone}</a></td>
          </tr>
          <tr style="background-color: #f9fafb;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #e5e7eb;">Email Address:</td>
            <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;"><a href="mailto:${inquiry.email}">${inquiry.email}</a></td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #e5e7eb;">PG / Property Name:</td>
            <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;">${inquiry.propertyName || "N/A"}</td>
          </tr>
          <tr style="background-color: #f9fafb;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #e5e7eb;">City / Location:</td>
            <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;">${inquiry.city || "N/A"}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #e5e7eb;">Interested Plan:</td>
            <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; color: #4f46e5; font-weight: bold;">${inquiry.planInterest || "General Inquiry"}</td>
          </tr>
          <tr style="background-color: #f9fafb;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #e5e7eb;">Notes / Message:</td>
            <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;">${inquiry.message || "None provided"}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold;">Submitted At:</td>
            <td style="padding: 10px;">${new Date(inquiry.createdAt).toLocaleString()}</td>
          </tr>
        </table>
        
        <div style="margin-top: 24px; padding: 16px; background-color: #eff6ff; border-radius: 6px; text-align: center;">
          <p style="margin: 0 0 10px 0; color: #1e40af; font-weight: bold;">Next Step:</p>
          <a href="tel:${inquiry.phone}" style="display: inline-block; background-color: #2563eb; color: #ffffff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: bold;">Call Client Now (${inquiry.phone})</a>
        </div>
      </div>
    `;

    // Trigger Admin Email
    sendMail({
      to: adminEmail,
      subject: `🔥 [New Lead] ${inquiry.name} - ${inquiry.phone} (${inquiry.planInterest})`,
      html: adminHtml,
    }).catch((err) => console.error("Error sending admin notification email:", err));

    // Send Client Confirmation Email
    const clientHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; padding: 24px;">
        <h2 style="color: #4f46e5;">Thank You for Reaching Out to RentPGMS!</h2>
        <p>Dear ${inquiry.name},</p>
        <p>We have successfully received your request regarding <strong>${inquiry.planInterest || "our platform solutions"}</strong>.</p>
        <p>Our sales executive will review your details and call you back shortly at <strong>${inquiry.phone}</strong> to guide you through setup, pricing, and answer any questions.</p>
        <br/>
        <p>Best regards,</p>
        <p><strong>RentPGMS Team</strong><br/>Smart PG & Co-Living Management</p>
      </div>
    `;

    sendMail({
      to: inquiry.email,
      subject: `Thank you for contacting RentPGMS - We'll call you shortly!`,
      html: clientHtml,
    }).catch((err) => console.error("Error sending client confirmation email:", err));

    return NextResponse.json({
      success: true,
      message: "Thank you! Your details have been saved. Our representative will call you shortly.",
      inquiryId: inquiry.id,
    });
  } catch (error: any) {
    console.error("Public contact form submission error:", error);
    return NextResponse.json({ error: "Failed to process inquiry submission." }, { status: 500 });
  }
}
