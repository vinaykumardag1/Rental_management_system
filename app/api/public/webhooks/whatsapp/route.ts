import { NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";

// Signature verification middleware
function verifyMetaSignature(rawBody: string, signatureHeader: string | null): boolean {
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (!appSecret) {
    console.warn("WHATSAPP_APP_SECRET not configured. Skipping webhook signature verification.");
    return true; // Pass in dev/testing if not configured
  }

  if (!signatureHeader) return false;

  // Header format is sha256=signature
  const signatureParts = signatureHeader.split("=");
  if (signatureParts.length !== 2 || signatureParts[0] !== "sha256") return false;

  const expectedSignature = signatureParts[1];
  const computedSignature = crypto
    .createHmac("sha256", appSecret)
    .update(rawBody)
    .digest("hex");

  return crypto.timingSafeEqual(Buffer.from(computedSignature), Buffer.from(expectedSignature));
}

// GET handler: Webhook Verification
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get("hub.mode");
    const token = searchParams.get("hub.verify_token");
    const challenge = searchParams.get("hub.challenge");
    const pgId = searchParams.get("pgId");

    if (mode && token) {
      if (mode === "subscribe") {
        let isAuthorized = false;

        if (pgId) {
          // Multi-tenant check: lookup verified token for this PG
          const config = await prisma.whatsAppConfig.findUnique({
            where: { pgId },
          });
          if (config && config.webhookVerifyToken === token) {
            isAuthorized = true;
          }
        }

        // Global token fallback for single webhook configured in App dashboard
        const globalVerifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || "stayhub_verify_token_123";
        if (token === globalVerifyToken) {
          isAuthorized = true;
        }

        if (isAuthorized && challenge) {
          console.log("WhatsApp webhook verified successfully!");
          return new Response(challenge, { status: 200 });
        }
      }
    }

    return new Response("Forbidden", { status: 403 });
  } catch (error) {
    console.error("Webhook verification error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

// POST handler: Webhook Notification Callback
export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signatureHeader = request.headers.get("x-hub-signature-256");

    if (!verifyMetaSignature(rawBody, signatureHeader)) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);

    // Validate payload shape
    if (payload.object !== "whatsapp_business_account") {
      return NextResponse.json({ status: "ignored" });
    }

    const entries = payload.entry || [];
    for (const entry of entries) {
      const changes = entry.changes || [];
      for (const change of changes) {
        if (change.field === "messages") {
          const value = change.value || {};
          const statuses = value.statuses || [];

          for (const statusObj of statuses) {
            const metaMessageId = statusObj.id;
            const metaStatus = statusObj.status?.toUpperCase(); // SENT, DELIVERED, READ, FAILED
            const errors = statusObj.errors || [];

            if (metaMessageId && metaStatus) {
              let errorMessage = null;
              if (metaStatus === "FAILED" && errors.length > 0) {
                errorMessage = errors[0].message || "Meta sending failed";
              }

              // Update the log matching this Meta Message ID
              const logExists = await prisma.whatsAppMessageLog.findUnique({
                where: { metaMessageId },
              });

              if (logExists) {
                await prisma.whatsAppMessageLog.update({
                  where: { metaMessageId },
                  data: {
                    status: metaStatus,
                    errorMessage: errorMessage,
                  },
                });
                console.log(`WhatsApp message log ${metaMessageId} updated to status: ${metaStatus}`);
              } else {
                console.warn(`WhatsApp webhook received for unknown message ID: ${metaMessageId}`);
              }
            }
          }
        }
      }
    }

    return NextResponse.json({ status: "success" });
  } catch (error: any) {
    console.error("Webhook callback processing error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
