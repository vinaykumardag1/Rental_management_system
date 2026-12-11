import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  loadPgKnowledgeContext,
  runVoiceAgentTurn,
  type VoiceTurnMessage,
} from "@/services/voiceAgentService";

function verifyVoiceWebhookSecret(request: Request): boolean {
  const configuredSecret = process.env.VOICE_WEBHOOK_SECRET;
  if (!configuredSecret) {
    return true;
  }
  const url = new URL(request.url);
  const headerSecret = request.headers.get("x-voice-webhook-secret");
  const querySecret = url.searchParams.get("secret");
  return headerSecret === configuredSecret || querySecret === configuredSecret;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildTwimlResponse(params: {
  reply: string;
  pgId: string;
  callLogId: string;
  actionUrl: string;
  transferPhone?: string | null;
}) {
  const { reply, pgId, callLogId, actionUrl, transferPhone } = params;
  const escapedReply = escapeXml(reply);

  if (transferPhone) {
    const cleanPhone = escapeXml(transferPhone);
    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Aditi" language="en-IN">${escapedReply}</Say>
  <Dial>${cleanPhone}</Dial>
</Response>`;
  }

  const nextAction = escapeXml(
    `${actionUrl}?pgId=${encodeURIComponent(pgId)}&callLogId=${encodeURIComponent(callLogId)}&format=twiml`
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="speech" language="en-IN" speechTimeout="auto" action="${nextAction}" method="POST">
    <Say voice="Polly.Aditi" language="en-IN">${escapedReply}</Say>
  </Gather>
  <Say voice="Polly.Aditi" language="en-IN">I did not hear anything. Please call us back whenever you need help. Goodbye.</Say>
</Response>`;
}

async function resolvePgId(
  url: URL,
  headers: Headers,
  payload: Record<string, string>
): Promise<string | null> {
  const explicitPgId =
    url.searchParams.get("pgId") ||
    headers.get("x-pg-id") ||
    payload.pgId ||
    payload.pg_id ||
    payload.CustomField;

  if (explicitPgId) {
    return explicitPgId.trim();
  }

  // Optional fallback: match called PG phone number (Twilio "To" / Exotel "CallTo")
  const calledNumber = payload.To || payload.Called || payload.CallTo || payload.to;
  if (calledNumber) {
    const digits = calledNumber.replace(/\D/g, "").slice(-10);
    if (digits.length >= 8) {
      const pg = await prisma.pG.findFirst({
        where: { phone: { contains: digits } },
        select: { id: true },
      });
      if (pg) return pg.id;
    }
  }

  return null;
}

/**
 * GET /api/voice/webhook
 * Telephony webhook verification / initial TwiML greeting check.
 */
export async function GET(request: Request) {
  if (!verifyVoiceWebhookSecret(request)) {
    return NextResponse.json({ error: "Invalid webhook secret" }, { status: 401 });
  }

  const url = new URL(request.url);
  const challenge = url.searchParams.get("challenge") || url.searchParams.get("hub.challenge");
  if (challenge) {
    return new Response(challenge, { status: 200 });
  }

  return NextResponse.json({
    ok: true,
    service: "RentPGMS AI Voice Webhook (Ananya)",
    supportedProviders: ["Twilio", "Plivo", "Exotel", "Custom WebSocket Media Stream"],
    usage: "POST JSON or x-www-form-urlencoded with pgId, callerPhone/From, and speechText/SpeechResult.",
  });
}

/**
 * POST /api/voice/webhook
 * Stateless/session-tracked telephony webhook controller (STT -> Gemini 2.5 Flash -> TTS/TwiML).
 */
export async function POST(request: Request) {
  try {
    if (!verifyVoiceWebhookSecret(request)) {
      return NextResponse.json({ error: "Invalid webhook secret" }, { status: 401 });
    }

    const url = new URL(request.url);
    const contentType = request.headers.get("content-type") || "";
    let rawPayload: Record<string, any> = {};

    if (contentType.includes("application/x-www-form-urlencoded")) {
      const formText = await request.text();
      const formParams = new URLSearchParams(formText);
      formParams.forEach((value, key) => {
        rawPayload[key] = value;
      });
    } else {
      rawPayload = await request.json().catch(() => ({}));
    }

    const pgId = await resolvePgId(url, request.headers, rawPayload);
    if (!pgId) {
      return NextResponse.json(
        { error: "Missing pgId. Pass ?pgId=<id>, x-pg-id header, or pgId in payload." },
        { status: 400 }
      );
    }

    const wantsTwiml =
      url.searchParams.get("format") === "twiml" ||
      contentType.includes("application/x-www-form-urlencoded") ||
      Boolean(rawPayload.CallSid);

    const callerPhone = String(
      rawPayload.callerPhone ||
        rawPayload.From ||
        rawPayload.CallFrom ||
        rawPayload.from ||
        "Unknown Caller"
    );

    const speechText = String(
      rawPayload.speechText ||
        rawPayload.SpeechResult ||
        rawPayload.Text ||
        rawPayload.transcript ||
        ""
    ).trim();

    const callLogIdParam =
      url.searchParams.get("callLogId") ||
      (rawPayload.callLogId ? String(rawPayload.callLogId) : undefined);

    const callDirection =
      String(rawPayload.callDirection || rawPayload.Direction || "INBOUND").toUpperCase() ===
      "OUTBOUND"
        ? "OUTBOUND"
        : "INBOUND";

    // Handle initial call ring before caller has spoken
    if (!speechText) {
      const ctx = await loadPgKnowledgeContext(pgId);
      const greeting = `Hello, thank you for calling ${ctx.pgName}, this is Ananya speaking. Are you calling to enquire about a new bed or do you need help as an existing resident?`;

      const initialTranscript: VoiceTurnMessage[] = [{ role: "model", text: greeting }];
      const createdLog = await prisma.aiCallLog.create({
        data: {
          pgId,
          callerPhone,
          callDirection,
          intent: "CALL_STARTED",
          durationSeconds: 4,
          summary: `Call answered by Ananya for ${ctx.pgName}`,
          recordingOrTranscript: JSON.stringify(initialTranscript),
        },
      });

      if (wantsTwiml) {
        const xml = buildTwimlResponse({
          reply: greeting,
          pgId,
          callLogId: createdLog.id,
          actionUrl: `${url.origin}${url.pathname}`,
        });
        return new Response(xml, {
          status: 200,
          headers: { "Content-Type": "application/xml" },
        });
      }

      return NextResponse.json({
        success: true,
        reply: greeting,
        intent: "CALL_STARTED",
        transferToOwner: false,
        toolCalls: [],
        callLogId: createdLog.id,
        pgName: ctx.pgName,
      });
    }

    // Rehydrate conversation history from callLogId if not supplied inline
    let history: VoiceTurnMessage[] = Array.isArray(rawPayload.history)
      ? rawPayload.history
      : [];

    if (history.length === 0 && callLogIdParam) {
      const existingLog = await prisma.aiCallLog.findFirst({
        where: { id: callLogIdParam, pgId },
        select: { recordingOrTranscript: true },
      });
      if (existingLog?.recordingOrTranscript) {
        try {
          const parsed = JSON.parse(existingLog.recordingOrTranscript);
          if (Array.isArray(parsed)) {
            history = parsed;
          }
        } catch {
          // Ignore malformed transcript JSON
        }
      }
    }

    const result = await runVoiceAgentTurn({
      pgId,
      message: speechText,
      history,
      callerPhone,
      callDirection,
      callLogId: callLogIdParam,
      durationSeconds: rawPayload.CallDuration ? Number(rawPayload.CallDuration) : undefined,
    });

    if (wantsTwiml) {
      let transferPhone: string | null = null;
      if (result.transferToOwner) {
        const pg = await prisma.pG.findUnique({
          where: { id: pgId },
          select: { phone: true },
        });
        transferPhone = pg?.phone || null;
      }

      const xml = buildTwimlResponse({
        reply: result.reply,
        pgId,
        callLogId: result.callLogId,
        actionUrl: `${url.origin}${url.pathname}`,
        transferPhone,
      });

      return new Response(xml, {
        status: 200,
        headers: { "Content-Type": "application/xml" },
      });
    }

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    console.error("Voice webhook error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to process voice webhook turn" },
      { status: 500 }
    );
  }
}
