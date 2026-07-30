import { Queue, Worker, Job } from "bullmq";
import IORedis from "ioredis";
import * as whatsappService from "./whatsapp";
import prisma from "./prisma";

const REDIS_URL = process.env.REDIS_URL;

declare global {
  var whatsappQueueGlobal: Queue | null | undefined;
  var whatsappWorkerGlobal: Worker | null | undefined;
  var whatsappRedisGlobal: IORedis | null | undefined;
  var whatsappDbQueueTimerGlobal: NodeJS.Timeout | null | undefined;
}

let queue: Queue | null = globalThis.whatsappQueueGlobal ?? null;
let worker: Worker | null = globalThis.whatsappWorkerGlobal ?? null;
let isQueueEnabled = !!queue;
let isDbQueueProcessing = false;

interface WhatsAppJobData {
  pgId: string;
  tenantId: string;
  toPhone: string;
  messageType: "TEXT" | "TEMPLATE" | "RECEIPT" | "IMAGE";
  payload: any;
}

function serializeQueuePayload(data: WhatsAppJobData) {
  return JSON.stringify({
    pgId: data.pgId,
    tenantId: data.tenantId,
    toPhone: data.toPhone,
    messageType: data.messageType,
    payload: data.payload,
  });
}

async function processPendingDbJobs() {
  if (isDbQueueProcessing) {
    return;
  }

  isDbQueueProcessing = true;

  try {
    const pendingJobs = await prisma.whatsAppMessageLog.findMany({
      where: { status: "QUEUED" },
      orderBy: { createdAt: "asc" },
      take: 10,
    });

    for (const job of pendingJobs) {
      try {
        const payload = JSON.parse(job.errorMessage || "{}");
        if (!payload || !payload.messageType) {
          continue;
        }

        if (payload.messageType === "TEXT") {
          await whatsappService.sendText(payload.pgId, payload.tenantId, payload.toPhone, payload.payload?.text, {
            existingLogId: job.id,
          });
        } else if (payload.messageType === "TEMPLATE") {
          await whatsappService.sendTemplate(
            payload.pgId,
            payload.tenantId,
            payload.toPhone,
            payload.payload?.templateName,
            payload.payload?.languageCode,
            payload.payload?.components,
            { existingLogId: job.id }
          );
        } else if (payload.messageType === "RECEIPT") {
          await whatsappService.sendDocument(
            payload.pgId,
            payload.tenantId,
            payload.toPhone,
            payload.payload?.documentUrl,
            payload.payload?.filename,
            { existingLogId: job.id }
          );
        } else if (payload.messageType === "IMAGE") {
          await whatsappService.sendImage(
            payload.pgId,
            payload.tenantId,
            payload.toPhone,
            payload.payload?.imageUrl,
            payload.payload?.caption,
            { existingLogId: job.id }
          );
        }
      } catch (error: any) {
        await prisma.whatsAppMessageLog.update({
          where: { id: job.id },
          data: {
            status: "FAILED",
            errorMessage: error.message || "Unknown queue processing error",
            retryCount: { increment: 1 },
          },
        });
      }
    }
  } finally {
    isDbQueueProcessing = false;
  }
}

if (globalThis.whatsappDbQueueTimerGlobal) {
  clearInterval(globalThis.whatsappDbQueueTimerGlobal);
}
globalThis.whatsappDbQueueTimerGlobal = setInterval(() => {
  void processPendingDbJobs();
}, 3000);

// Initialize BullMQ if REDIS_URL environment variable is provided
if (REDIS_URL) {
  if (!globalThis.whatsappQueueGlobal || !globalThis.whatsappWorkerGlobal || !globalThis.whatsappRedisGlobal) {
    try {
      if (globalThis.whatsappRedisGlobal) {
        try { globalThis.whatsappRedisGlobal.disconnect(); } catch {}
      }
      if (globalThis.whatsappWorkerGlobal) {
        void globalThis.whatsappWorkerGlobal.close().catch(() => {});
      }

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

      const q = new Queue("whatsapp-messages", { connection });

      const w = new Worker(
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

      w.on("failed", (job, err) => {
        console.error(`WhatsApp job ${job?.id} failed after retries:`, err.message);
      });

      globalThis.whatsappRedisGlobal = connection;
      globalThis.whatsappQueueGlobal = q;
      globalThis.whatsappWorkerGlobal = w;

      queue = q;
      worker = w;
      isQueueEnabled = true;
    } catch (error) {
      console.error("Failed to initialize BullMQ WhatsApp Queue:", error);
      isQueueEnabled = false;
    }
  } else {
    isQueueEnabled = true;
  }
} else {
  console.log("REDIS_URL not configured. WhatsApp Queue will run in SYNCHRONOUS fallback mode.");
}

export async function addWhatsAppJob(data: WhatsAppJobData) {
  try {
    // Verify feature toggle is enabled
    const pg = await prisma.pG.findUnique({
      where: { id: data.pgId },
      select: { allowedFeatures: true },
    });
    
    if (pg && !pg.allowedFeatures.includes("WHATSAPP")) {
      console.log(`WhatsApp is disabled for PG: ${data.pgId}. Skipping message queuing.`);
      return { status: "disabled" };
    }

    const log = await prisma.whatsAppMessageLog.create({
      data: {
        pgId: data.pgId,
        tenantId: data.tenantId,
        tenantPhone: data.toPhone,
        messageType: data.messageType,
        status: "QUEUED",
        errorMessage: serializeQueuePayload(data),
      },
    });

    console.log(`WhatsApp message queued in DB for ${data.toPhone} (job ${log.id})`);
    return { status: "queued_db", jobId: log.id };
  } catch (error: any) {
    console.error("Database queue add failed, falling back to sync execution:", error.message);
  }

  console.log(`Executing WhatsApp dispatch synchronously for ${data.toPhone} (DB queue fallback)`);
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
