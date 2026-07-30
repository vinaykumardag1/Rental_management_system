import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { z } from "zod";
import { sendMail } from "@/lib/mail";

const createAccountSchema = z.object({
  // Owner Info
  ownerName: z.string().min(2, "Owner name must be at least 2 characters"),
  ownerEmail: z.string().email("Invalid email format"),
  ownerPassword: z.string().min(6, "Password must be at least 6 characters"),
  ownerPhone: z.string().optional().nullable(),
  
  // Subscription Settings
  maxPGs: z.number().int().positive().default(2),
  maxTenants: z.number().int().positive().default(100),
  
  // PG Info
  pgName: z.string().min(2, "PG Name must be at least 2 characters"),
  pgAddress: z.string().min(5, "Address must be at least 5 characters"),
  pgPhone: z.string().min(10, "Phone number must be at least 10 characters"),
  pgDescription: z.string().optional().nullable(),
  foodCharges: z.number().default(0),
  electricityRate: z.number().default(0),
  waterRate: z.number().default(0),
  maintenanceRate: z.number().default(0),
  depositAmount: z.number().default(0),
  
  // SMTP Settings
  smtpHost: z.string().optional().nullable(),
  smtpPort: z.string().optional().nullable(),
  smtpUser: z.string().optional().nullable(),
  smtpPass: z.string().optional().nullable(),
  smtpFrom: z.string().optional().nullable(),
  allowedFeatures: z.array(z.string()).default(["WHATSAPP", "STAFF_MANAGEMENT"]),
});

export async function GET(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden: Super Admin only" }, { status: 403 });
    }

    const owners = await prisma.user.findMany({
      where: { role: "PG_OWNER" },
      include: {
        subscriptions: {
          orderBy: { createdAt: "desc" },
        },
        ownedPGs: {
          include: {
            settings: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formattedOwners = owners.map((owner) => {
      const activeSub = owner.subscriptions.find((sub) => sub.status === "ACTIVE") || owner.subscriptions[0];
      return {
        id: owner.id,
        name: owner.name,
        email: owner.email,
        phone: owner.phone || "",
        status: owner.status,
        createdAt: owner.createdAt,
        subscription: activeSub ? {
          id: activeSub.id,
          planName: activeSub.planName,
          status: activeSub.status,
          maxPGs: activeSub.maxPGs,
          maxTenants: activeSub.maxTenants,
          startDate: activeSub.startDate,
          endDate: activeSub.endDate,
        } : null,
        pgs: owner.ownedPGs.map((pg) => {
          const smtpHost = pg.settings.find(s => s.key === "SMTP_HOST")?.value || "";
          const smtpPort = pg.settings.find(s => s.key === "SMTP_PORT")?.value || "";
          const smtpUser = pg.settings.find(s => s.key === "SMTP_USER")?.value || "";
          const smtpPass = pg.settings.find(s => s.key === "SMTP_PASS")?.value || "";
          const smtpFrom = pg.settings.find(s => s.key === "SMTP_FROM")?.value || "";
          return {
            id: pg.id,
            name: pg.name,
            address: pg.address,
            phone: pg.phone,
            description: pg.description || "",
            foodCharges: Number(pg.foodCharges),
            electricityRate: Number(pg.electricityRate),
            waterRate: Number(pg.waterRate),
            maintenanceRate: Number(pg.maintenanceRate),
            depositAmount: Number(pg.depositAmount),
            smtp: {
              host: smtpHost,
              port: smtpPort,
              user: smtpUser,
              pass: smtpPass,
              from: smtpFrom,
            },
            allowedFeatures: pg.allowedFeatures,
          };
        })
      };
    });

    return NextResponse.json(formattedOwners);
  } catch (error: any) {
    console.error("Fetch PG accounts error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    if (!userId || role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden: Super Admin only" }, { status: 403 });
    }

    const body = await request.json();
    const result = createAccountSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const data = result.data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.ownerEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "A user with this email address already exists" },
        { status: 400 }
      );
    }

    // Hash Owner password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.ownerPassword, salt);

    // Create Owner, Subscription, PG, and SMTP settings in a transaction
    const resultTx = await prisma.$transaction(async (tx) => {
      // 1. Create User
      const ownerUser = await tx.user.create({
        data: {
          name: data.ownerName,
          email: data.ownerEmail,
          passwordHash,
          phone: data.ownerPhone,
          role: "PG_OWNER",
          status: "ACTIVE",
          isEmailVerified: true,
        },
      });

      // 2. Create Active Subscription for custom limits (e.g. max PGs = 2)
      const sub = await tx.subscription.create({
        data: {
          userId: ownerUser.id,
          planName: "StayHub Custom Enterprise Plan",
          price: 0.00,
          status: "ACTIVE",
          startDate: new Date(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year active
          maxPGs: data.maxPGs,
          maxTenants: data.maxTenants,
        },
      });

      // 3. Create PG Property
      const pgProperty = await tx.pG.create({
        data: {
          name: data.pgName,
          address: data.pgAddress,
          phone: data.pgPhone,
          description: data.pgDescription,
          foodCharges: data.foodCharges,
          electricityRate: data.electricityRate,
          waterRate: data.waterRate,
          maintenanceRate: data.maintenanceRate,
          depositAmount: data.depositAmount,
          ownerId: ownerUser.id,
          allowedFeatures: data.allowedFeatures,
        },
      });

      // 4. Save SMTP Settings if provided
      const smtpSettings = [];
      if (data.smtpHost && data.smtpHost.trim() !== "") {
        const keys = [
          { key: "SMTP_HOST", value: data.smtpHost },
          { key: "SMTP_PORT", value: data.smtpPort || "587" },
          { key: "SMTP_USER", value: data.smtpUser || "" },
          { key: "SMTP_PASS", value: data.smtpPass || "" },
          { key: "SMTP_FROM", value: data.smtpFrom || `"StayHub PG Notification" <${data.smtpUser}>` },
        ];

        for (const item of keys) {
          const setting = await tx.settings.create({
            data: {
              pgId: pgProperty.id,
              key: item.key,
              value: item.value,
            },
          });
          smtpSettings.push(setting);
        }
      }

      return { ownerUser, sub, pgProperty };
    });

    // 5. Send onboarding email (outside database transaction to prevent blocking/locking)
    let emailSent = false;
    let emailError = null;

    const emailHtml = `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #6366f1;">Welcome to RentPGMS!</h2>
        <p>Hi ${data.ownerName},</p>
        <p>Your platform administrator has created a PG Management account for you.</p>
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #6366f1;">
          <p style="margin: 0 0 10px 0;"><strong>Your Login Credentials:</strong></p>
          <p style="margin: 5px 0;">Email: <code>${data.ownerEmail}</code></p>
          <p style="margin: 5px 0;">Password: <code>${data.ownerPassword}</code></p>
        </div>
        <p><strong>Configured Property:</strong></p>
        <ul>
          <li>Property Name: ${data.pgName}</li>
          <li>Address: ${data.pgAddress}</li>
        </ul>
        <p>Your subscription allows you to manage up to <strong>${data.maxPGs} Properties (PGs)</strong> and up to <strong>${data.maxTenants} Tenants</strong>.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/login" style="display: inline-block; background-color: #6366f1; color: white; padding: 10px 20px; border-radius: 6px; text-decoration: none; margin-top: 15px; font-weight: bold;">Login to Your Dashboard</a>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 30px;" />
        <p style="font-size: 12px; color: #64748b;">This is an automated onboarding email. If you did not expect this, please contact support.</p>
      </div>
    `;

    // Retrieve the SMTP details if inputted to send onboarding
    const localSmtpConfig = (data.smtpHost && data.smtpHost.trim() !== "") ? {
      host: data.smtpHost,
      port: Number(data.smtpPort) || 587,
      user: data.smtpUser || "",
      pass: data.smtpPass || "",
      from: data.smtpFrom || `"RentPGMS" <${data.smtpUser}>`,
    } : null;

    const emailResult = await sendMail({
      to: data.ownerEmail,
      subject: "Welcome to RentPGMS - Your PG Account is Ready",
      html: emailHtml,
      smtpConfig: localSmtpConfig,
    });

    emailSent = emailResult.success;
    if (!emailResult.success) {
      emailError = emailResult.info || emailResult.error;
    }

    return NextResponse.json({
      message: "PG Owner account and property created successfully",
      owner: {
        id: resultTx.ownerUser.id,
        name: resultTx.ownerUser.name,
        email: resultTx.ownerUser.email,
      },
      property: {
        id: resultTx.pgProperty.id,
        name: resultTx.pgProperty.name,
      },
      emailSent,
      emailError,
    }, { status: 201 });

  } catch (error: any) {
    console.error("Create PG account error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
