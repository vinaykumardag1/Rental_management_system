import { Queue, Worker, Job } from "bullmq";
import IORedis from "ioredis";
import * as whatsappService from "./whatsapp";

const REDIS_URL = process.env.REDIS_URL;
let queue: Queue | null = null;
let worker: Worker | null = null;
let isQueueEnabled = false;

interface WhatsAppJobData {
  pgId: string;
  tenantId: string;
  toPhone: string;
  messageType: "TEXT" | "TEMPLATE" | "RECEIPT" | "IMAGE";
  payload: any;
}

// Initialize BullMQ if REDIS_URL environment variable is provided
if (REDIS_URL) {
  try {
    const connection = new IORedis(REDIS_URL, {
      maxRetriesPerRequest: null,
      connectTimeout: 5000,
    });

    connection.on("error", (err) => {
      console.warn("Redis connection error, falling back to sync WhatsApp sending:", err.message);
      isQueueEnabled = false;
    });

    connection.on("connect", () => {
      console.log("Redis connected successfully for WhatsApp Queue.");
      isQueueEnabled = true;
    });

    queue = new Queue("whatsapp-messages", { connection });

    worker = new Worker(
      "whatsapp-messages",
      async (job: Job<WhatsAppJobData>) => {
        const { pgId, tenantId, toPhone, messageType, payload } = job.data;
        console.log(`Processing WhatsApp queue job ${job.id} for type ${messageType}...`);

        try {
          if (messageType === "TEXT") {
            await whatsappService.sendText(pgId, tenantId, toPhone, payload.text);
          } else if (messageType === "TEMPLATE") {
            await whatsappService.sendTemplate(
              pgId,
              tenantId,
              toPhone,
              payload.templateName,
              payload.languageCode,
              payload.components
            );
          } else if (messageType === "RECEIPT") {
            await whatsappService.sendDocument(pgId, tenantId, toPhone, payload.documentUrl, payload.filename);
          } else if (messageType === "IMAGE") {
            await whatsappService.sendImage(pgId, tenantId, toPhone, payload.imageUrl, payload.caption);
          }
        } catch (error: any) {
          console.error(`Queue job ${job.id} failed:`, error.message);
          throw error;
        }
      },
      {
        connection,
        limiter: {
          max: 80, // Safe Meta rate limit
          duration: 1000,
        },
      }
    );

    worker.on("failed", (job, err) => {
      console.error(`WhatsApp job ${job?.id} failed after retries:`, err.message);
    });

  } catch (error) {
    console.error("Failed to initialize BullMQ WhatsApp Queue:", error);
    isQueueEnabled = false;
  }
} else {
  console.log("REDIS_URL not configured. WhatsApp Queue will run in SYNCHRONOUS fallback mode.");
}

export async function addWhatsAppJob(data: WhatsAppJobData) {
  if (isQueueEnabled && queue) {
    try {
      await queue.add(`msg-${Date.now()}`, data, {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
      });
      console.log(`WhatsApp message queued successfully via BullMQ for ${data.toPhone}`);
      return { status: "queued" };
    } catch (err) {
      console.error("BullMQ add failed, falling back to sync execution:", err);
    }
  }

  // Synchronous fallback
  console.log(`Executing WhatsApp dispatch synchronously for ${data.toPhone} (Queue disabled/fallback)`);
  try {
    if (data.messageType === "TEXT") {
      await whatsappService.sendText(data.pgId, data.tenantId, data.toPhone, data.payload.text);
    } else if (data.messageType === "TEMPLATE") {
      await whatsappService.sendTemplate(
        data.pgId,
        data.tenantId,
        data.toPhone,
        data.payload.templateName,
        data.payload.languageCode,
        data.payload.components
      );
    } else if (data.messageType === "RECEIPT") {
      await whatsappService.sendDocument(data.pgId, data.tenantId, data.toPhone, data.payload.documentUrl, data.payload.filename);
    } else if (data.messageType === "IMAGE") {
      await whatsappService.sendImage(data.pgId, data.tenantId, data.toPhone, data.payload.imageUrl, data.payload.caption);
    }
    return { status: "sent_sync" };
  } catch (error: any) {
    console.error("Synchronous WhatsApp dispatch failed:", error.message);
    throw error;
  }
}
