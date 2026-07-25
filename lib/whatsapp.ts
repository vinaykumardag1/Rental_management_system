import crypto from "crypto";
import axios from "axios";
import prisma from "./prisma";

const ENCRYPTION_ALGORITHM = "aes-256-cbc";
const ENCRYPTION_KEY = getEncryptionKey();

function getEncryptionKey(): Buffer {
  const secret = process.env.WHATSAPP_ENCRYPTION_KEY || process.env.JWT_SECRET || "stayhub_default_secret_key_change_in_production_998877";
  return crypto.createHash("sha256").update(secret).digest();
}

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return `${iv.toString("hex")}:${encrypted}`;
}

export function decrypt(encryptedText: string): string {
  const parts = encryptedText.split(":");
  if (parts.length !== 2) throw new Error("Invalid encrypted text format");
  const iv = Buffer.from(parts[0], "hex");
  const encrypted = parts[1];
  const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, ENCRYPTION_KEY, iv);
  let decrypted = decipher.update(encrypted, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

export function formatPhoneNumberForWhatsApp(phone: string): string {
  let clean = phone.replace(/\D/g, "");
  if (clean.startsWith("0")) {
    clean = clean.substring(1);
  }
  if (clean.length === 10) {
    clean = "91" + clean; // Default to India country code
  }
  return clean;
}

export async function validateCredentials(accessToken: string, phoneNumberId: string): Promise<boolean> {
  try {
    const response = await axios.get(
      `https://graph.facebook.com/v20.0/${phoneNumberId.trim()}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken.trim()}`,
        },
      }
    );
    return response.status === 200;
  } catch (error) {
    console.error("Meta credentials validation failed:", error);
    return false;
  }
}

export async function sendWhatsAppMessage(
  pgId: string,
  tenantId: string,
  toPhone: string,
  messageType: string,
  payload: any,
  options?: { existingLogId?: string }
) {
  // Fetch WhatsApp settings configuration
  const config = await prisma.whatsAppConfig.findUnique({
    where: { pgId },
  });

  if (!config || !config.isActive) {
    throw new Error(`WhatsApp is not configured or is inactive for PG: ${pgId}`);
  }

  const accessToken = decrypt(config.accessTokenEncrypted).trim();
  const phoneNumberId = config.phoneNumberId.trim();
  const normalizedPhone = formatPhoneNumberForWhatsApp(toPhone).trim();

  const url = `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`;
  const body = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: normalizedPhone,
    ...payload,
  };

  let log;

  if (options?.existingLogId) {
    log = await prisma.whatsAppMessageLog.update({
      where: { id: options.existingLogId },
      data: {
        pgId,
        tenantId,
        tenantPhone: normalizedPhone,
        messageType,
        status: "SENT",
        errorMessage: null,
      },
    });
  } else {
    log = await prisma.whatsAppMessageLog.create({
      data: {
        pgId,
        tenantId,
        tenantPhone: normalizedPhone,
        messageType,
        status: "SENT",
      },
    });
  }

  try {
    const response = await axios.post(url, body, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    const data = response.data;
    const metaMessageId = data.messages?.[0]?.id;

    if (metaMessageId) {
      await prisma.whatsAppMessageLog.update({
        where: { id: log.id },
        data: {
          metaMessageId,
        },
      });
    }

    return { success: true, logId: log.id, metaMessageId };
  } catch (error: any) {
    const errorDetails = error.response?.data?.error?.message || error.message || "Unknown Meta API error";
    console.error(`WhatsApp message dispatch failed to ${normalizedPhone}:`, errorDetails);

    await prisma.whatsAppMessageLog.update({
      where: { id: log.id },
      data: {
        status: "FAILED",
        errorMessage: errorDetails,
      },
    });

    throw new Error(errorDetails);
  }
}

export async function sendText(
  pgId: string,
  tenantId: string,
  toPhone: string,
  text: string,
  options?: { existingLogId?: string }
) {
  return await sendWhatsAppMessage(pgId, tenantId, toPhone, "TEXT", {
    type: "text",
    text: { body: text },
  }, options);
}

export async function sendTemplate(
  pgId: string,
  tenantId: string,
  toPhone: string,
  templateName: string,
  languageCode: string = "en",
  components: any[] = [],
  options?: { existingLogId?: string }
) {
  return await sendWhatsAppMessage(pgId, tenantId, toPhone, "TEMPLATE", {
    type: "template",
    template: {
      name: templateName,
      language: { code: languageCode },
      components,
    },
  }, options);
}

export async function sendDocument(
  pgId: string,
  tenantId: string,
  toPhone: string,
  documentUrl: string,
  filename: string,
  options?: { existingLogId?: string }
) {
  // Ensure the document URL is fully qualified for Meta Cloud API access
  let fullUrl = documentUrl;
  if (documentUrl.startsWith("/")) {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    fullUrl = `${baseUrl}${documentUrl}`;
  }

  // Fallback for mock environment: Meta API will reject localhost or mock paths.
  // If it starts with localhost or is a mock, we log it and fallback gracefully.
  if (fullUrl.includes("localhost") || fullUrl.includes("127.0.0.1") || fullUrl.includes("receipts/")) {
    console.warn(`Local mock PDF link detected: ${fullUrl}. Meta API requires public URL.`);
    // We send a text message with the direct download link as fallback for testing.
    return await sendText(pgId, tenantId, toPhone, `Hello! Please download your payment receipt here: ${fullUrl}`, options);
  }

  return await sendWhatsAppMessage(pgId, tenantId, toPhone, "RECEIPT", {
    type: "document",
    document: {
      link: fullUrl,
      filename: filename,
    },
  }, options);
}

export async function sendImage(
  pgId: string,
  tenantId: string,
  toPhone: string,
  imageUrl: string,
  caption?: string,
  options?: { existingLogId?: string }
) {
  let fullUrl = imageUrl;
  if (imageUrl.startsWith("/")) {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    fullUrl = `${baseUrl}${imageUrl}`;
  }

  if (fullUrl.includes("localhost") || fullUrl.includes("127.0.0.1")) {
    console.warn(`Local mock image link detected: ${fullUrl}. Meta API requires public URL.`);
    return await sendText(pgId, tenantId, toPhone, `Hello! View your receipt image here: ${fullUrl}${caption ? ` - ${caption}` : ""}`, options);
  }

  return await sendWhatsAppMessage(pgId, tenantId, toPhone, "IMAGE", {
    type: "image",
    image: {
      link: fullUrl,
      caption: caption,
    },
  }, options);
}

// Template Builders
export function buildRentReminderComponents(
  tenantName: string,
  monthName: string,
  year: number,
  amount: string,
  dueDate: string,
  pgName: string
) {
  return [
    {
      type: "body",
      parameters: [
        { type: "text", text: tenantName },
        { type: "text", text: monthName },
        { type: "text", text: String(year) },
        { type: "text", text: amount },
        { type: "text", text: dueDate },
        { type: "text", text: pgName },
      ],
    },
  ];
}

export function buildPaymentConfirmationComponents(
  tenantName: string,
  amount: string,
  method: string,
  monthName: string,
  year: number,
  receiptNumber: string,
  pgName: string
) {
  return [
    {
      type: "body",
      parameters: [
        { type: "text", text: tenantName },
        { type: "text", text: amount },
        { type: "text", text: method },
        { type: "text", text: monthName },
        { type: "text", text: String(year) },
        { type: "text", text: receiptNumber },
        { type: "text", text: pgName },
      ],
    },
  ];
}
