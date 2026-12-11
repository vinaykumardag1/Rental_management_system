import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import {
  buildPgVoiceSystemPrompt,
  runVoiceAgentTurn,
} from "@/services/voiceAgentService";

const simulateTurnSchema = z.object({
  pgId: z.string().min(1, "pgId is required"),
  message: z.string().min(1, "Message is required").max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        text: z.string(),
      })
    )
    .optional()
    .default([]),
  callerPhone: z.string().optional().default("Browser Simulator"),
  callLogId: z.string().optional(),
  durationSeconds: z.number().int().nonnegative().optional(),
});

async function authorizePgAccess(pgId: string, userId: string | null, role: string | null) {
  if (!userId || !role) {
    return { allowed: false, status: 401, error: "Unauthorized" };
  }
  if (!["SUPER_ADMIN", "PG_OWNER", "MANAGER"].includes(role)) {
    return { allowed: false, status: 403, error: "Forbidden: Owner or Manager access required" };
  }

  if (role === "SUPER_ADMIN") {
    const pg = await prisma.pG.findUnique({ where: { id: pgId }, select: { id: true } });
    if (!pg) return { allowed: false, status: 404, error: "PG property not found" };
    return { allowed: true as const };
  }

  const pg = await prisma.pG.findFirst({
    where: {
      id: pgId,
      OR: [{ ownerId: userId }, { managerId: userId }],
    },
    select: { id: true },
  });

  if (!pg) {
    return { allowed: false, status: 403, error: "Access denied for this PG property" };
  }

  return { allowed: true as const };
}

/**
 * GET /api/voice/simulate-turn?pgId=...
 * Loads PG prompt preview, visit bookings, and AI call logs strictly scoped by pgId.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pgId = searchParams.get("pgId");
    if (!pgId || pgId === "all") {
      return NextResponse.json(
        { error: "Please select a specific PG property to load voice agent telemetry." },
        { status: 400 }
      );
    }

    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");
    const auth = await authorizePgAccess(pgId, userId, role);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const [{ systemPrompt, context }, visitBookings, callLogs] = await Promise.all([
      buildPgVoiceSystemPrompt(pgId),
      prisma.pgVisitBooking.findMany({
        where: { pgId },
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
      prisma.aiCallLog.findMany({
        where: { pgId },
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
    ]);

    return NextResponse.json({
      pgId: context.pgId,
      pgName: context.pgName,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      initialGreeting: `Hello, thank you for calling ${context.pgName}, this is Ananya speaking. Are you calling to enquire about a new bed or do you need help as an existing resident?`,
      systemPromptPreview: systemPrompt,
      visitBookings,
      callLogs,
    });
  } catch (error: any) {
    console.error("Voice simulator GET error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to load voice agent data" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/voice/simulate-turn
 * Simulates a live caller turn inside the PG Owner Dashboard before connecting a telephony number.
 */
export async function POST(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const role = request.headers.get("x-user-role");

    const body = await request.json();
    const parsed = simulateTurnSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    const { pgId, message, history, callerPhone, callLogId, durationSeconds } = parsed.data;
    const auth = await authorizePgAccess(pgId, userId, role);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const result = await runVoiceAgentTurn({
      pgId,
      message,
      history,
      callerPhone,
      callDirection: "INBOUND",
      callLogId,
      durationSeconds,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    console.error("Voice simulator POST error:", error);
    const status = error?.message?.includes("GEMINI_API_KEY") ? 503 : 500;
    return NextResponse.json(
      { error: error?.message || "Failed to simulate voice turn" },
      { status }
    );
  }
}
