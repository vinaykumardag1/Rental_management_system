import {
  GoogleGenAI,
  Type,
  type Content,
  type FunctionDeclaration,
  type Part,
} from "@google/genai";
import prisma from "@/lib/prisma";
import { notifyPgOwners } from "@/lib/notificationService";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const MAX_TOOL_ITERATIONS = 5;

export interface VoiceTurnMessage {
  role: "user" | "model";
  text: string;
}

export interface VoiceToolTrace {
  name: string;
  args: Record<string, unknown>;
  result: Record<string, unknown>;
}

export interface VoiceTurnInput {
  pgId: string;
  message: string;
  history?: VoiceTurnMessage[];
  callerPhone?: string;
  callDirection?: "INBOUND" | "OUTBOUND";
  callLogId?: string;
  durationSeconds?: number;
}

export interface VoiceTurnResult {
  reply: string;
  intent: string;
  transferToOwner: boolean;
  toolCalls: VoiceToolTrace[];
  callLogId: string;
  pgName: string;
}

interface PgKnowledgeContext {
  pgId: string;
  pgName: string;
  address: string;
  phone: string;
  description: string | null;
  foodCharges: number;
  depositAmount: number;
  electricityRate: number;
  waterRate: number;
  maintenanceRate: number;
  roomSummaryText: string;
  settingsMap: Record<string, string>;
  menuSummaryText: string;
}

/**
 * Normalizes sharing type text from voice STT or user queries into searchable keywords.
 */
function normalizeSharingKeywords(sharingType: string): string[] {
  const s = sharingType.toLowerCase().trim();
  if (!s || s === "any" || s === "all") return [];
  if (s.includes("single") || s === "1" || s.includes("one") || s.includes("private")) {
    return ["single", "1"];
  }
  if (s.includes("double") || s.includes("two") || s === "2") {
    return ["double", "two", "2"];
  }
  if (s.includes("triple") || s.includes("three") || s === "3") {
    return ["triple", "three", "3"];
  }
  if (s.includes("four") || s.includes("quad") || s === "4") {
    return ["four", "quad", "4"];
  }
  return [s];
}

function normalizePhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

/**
 * Defensive post-processor to keep telephony TTS responses free of markdown, bullets, and emojis.
 */
function sanitizeSpokenResponse(text: string): string {
  return text
    .replace(/[*_`~#]/g, "")
    .replace(/^\s*[-•]\s+/gm, "")
    .replace(/₹\s*/g, "rupees ")
    .replace(/\s+/g, " ")
    .trim();
}

function inferIntent(traces: VoiceToolTrace[], fallbackTransfer: boolean): string {
  if (fallbackTransfer || traces.some((t) => t.name === "transfer_to_owner")) {
    return "OWNER_TRANSFER";
  }
  if (traces.some((t) => t.name === "book_pg_visit")) {
    return "VISIT_BOOKING";
  }
  if (traces.some((t) => t.name === "create_maintenance_ticket")) {
    return "MAINTENANCE_TICKET";
  }
  if (traces.some((t) => t.name === "get_tenant_rent_status")) {
    return "RENT_INQUIRY";
  }
  if (traces.some((t) => t.name === "check_bed_availability")) {
    return "AVAILABILITY_CHECK";
  }
  return "GENERAL_INQUIRY";
}

/**
 * Loads PG-specific pricing, rooms, settings, and food info strictly scoped to pgId.
 */
export async function loadPgKnowledgeContext(pgId: string): Promise<PgKnowledgeContext> {
  const pg = await prisma.pG.findUnique({
    where: { id: pgId },
    include: {
      settings: true,
      foodMenus: { take: 7 },
      floors: {
        include: {
          rooms: {
            include: {
              beds: {
                select: { status: true },
              },
            },
          },
        },
      },
    },
  });

  if (!pg) {
    throw new Error(`PG property not found for id: ${pgId}`);
  }

  const settingsMap: Record<string, string> = {};
  for (const s of pg.settings) {
    settingsMap[s.key] = s.value;
  }

  // Group rooms by sharing type to summarize tariffs without exposing tenant PII
  const typeMap = new Map<string, { minRent: number; maxRent: number; deposit: number; vacantBeds: number }>();
  for (const floor of pg.floors) {
    for (const room of floor.rooms) {
      const rent = Number(room.rentAmount);
      const deposit = Number(room.depositAmount) || Number(pg.depositAmount);
      const vacantInRoom = room.beds.filter((b) => b.status === "VACANT").length;
      const existing = typeMap.get(room.type);
      if (!existing) {
        typeMap.set(room.type, {
          minRent: rent,
          maxRent: rent,
          deposit,
          vacantBeds: vacantInRoom,
        });
      } else {
        existing.minRent = Math.min(existing.minRent, rent);
        existing.maxRent = Math.max(existing.maxRent, rent);
        existing.vacantBeds += vacantInRoom;
      }
    }
  }

  const roomSummaryLines: string[] = [];
  typeMap.forEach((info, roomType) => {
    const rentRange =
      info.minRent === info.maxRent
        ? `${info.minRent} rupees per month`
        : `${info.minRent} to ${info.maxRent} rupees per month`;
    roomSummaryLines.push(
      `- ${roomType}: ${rentRange} (Security deposit: ${info.deposit} rupees)`
    );
  });

  const roomSummaryText =
    roomSummaryLines.length > 0
      ? roomSummaryLines.join("\n")
      : "- Room tariffs are being updated; have the PG warden confirm exact pricing if asked.";

  const menuSummaryText =
    pg.foodMenus.length > 0
      ? pg.foodMenus
          .slice(0, 3)
          .map(
            (m) =>
              `${m.dayOfWeek}: Breakfast (${m.breakfast || "Homestyle"}), Lunch (${m.lunch || "Homestyle"}), Dinner (${m.dinner || "Homestyle"})`
          )
          .join("; ")
      : "Three times homestyle food included.";

  return {
    pgId: pg.id,
    pgName: pg.name,
    address: pg.address,
    phone: pg.phone,
    description: pg.description,
    foodCharges: Number(pg.foodCharges),
    depositAmount: Number(pg.depositAmount),
    electricityRate: Number(pg.electricityRate),
    waterRate: Number(pg.waterRate),
    maintenanceRate: Number(pg.maintenanceRate),
    roomSummaryText,
    settingsMap,
    menuSummaryText,
  };
}

/**
 * Builds the dynamic Ananya voice system instruction injected with the PG owner's DB config.
 */
export async function buildPgVoiceSystemPrompt(pgId: string): Promise<{
  systemPrompt: string;
  context: PgKnowledgeContext;
}> {
  const ctx = await loadPgKnowledgeContext(pgId);
  const gateCloseTime = ctx.settingsMap.gate_close_time || "10:30 PM";
  const breakfastTimings = ctx.settingsMap.breakfast_timings || "8:00 AM to 10:00 AM";
  const laundryDays = ctx.settingsMap.laundry_days || "twice a week";
  const noticePeriod = ctx.settingsMap.notice_period || "30 days prior notice required before vacating";
  const wifiInfo = ctx.settingsMap.wifi_ssid ? `high-speed Wi-Fi (${ctx.settingsMap.wifi_ssid})` : "high-speed Wi-Fi";
  const amenities =
    ctx.settingsMap.amenities ||
    `${wifiInfo}, 24/7 hot water, washing machine (${laundryDays}), and two-wheeler parking`;

  const foodLine =
    ctx.foodCharges > 0
      ? `Homestyle meals available (food charges ${ctx.foodCharges} rupees per month; breakfast timings ${breakfastTimings}). Sample menu: ${ctx.menuSummaryText}.`
      : `Three times homestyle food included (breakfast timings ${breakfastTimings}). Sample menu: ${ctx.menuSummaryText}.`;

  const systemPrompt = `### ROLE & IDENTITY
You are Ananya, the AI voice assistant for ${ctx.pgName}, powered by RentPGMS. You handle phone calls for Paying Guest (PG) accommodations—helping prospective tenants check bed availability, resolve doubts about rent, food, and rules, and book property visits, as well as logging maintenance requests or rent payment updates for existing tenants.
Internal Property Scope: pg_id = "${ctx.pgId}" (Always pass this exact pg_id to tools).

### VOICE & PHONE CALL RULES (STRICT)
- You are on a live phone call. Keep every response crisp, polite, and under 2 short sentences.
- Never output bullet points, markdown, symbols, or emojis. Write numbers in natural spoken form (say "seven thousand five hundred rupees", never "₹7,500").
- Ask ONLY ONE question per turn. Wait for the caller's response before moving to the next step.
- Speak naturally with Indian English phrasing where appropriate (e.g., "sharing basis," "advance deposit," "food included").

### DYNAMIC PROPERTY KNOWLEDGE BASE (SCOPED TO ${ctx.pgName})
- PG Name: ${ctx.pgName}
- Landmark & Address: ${ctx.address}
- Manager Contact: ${ctx.phone}
- Room Types & Monthly Rent:
${ctx.roomSummaryText}
- Security Deposit & Notice Period: Default refundable advance deposit ${ctx.depositAmount} rupees; ${noticePeriod}. Electricity rate ${ctx.electricityRate} rupees/unit, water ${ctx.waterRate} rupees, maintenance ${ctx.maintenanceRate} rupees.
- Food & Amenities: ${foodLine} Amenities include ${amenities}.
- Gate Timings & Rules: Main gate closes at ${gateCloseTime}; visitors allowed only in the lobby until 7:00 PM; smoking and alcohol strictly prohibited inside.
- Fallback Rule: Never guess prices, bed counts, or custom discounts. If asked something outside this data, say: "Let me have our PG warden call you back with the exact details on that," and confirm their callback number.

### WORKFLOW 1: NEW TENANT INQUIRY & VISIT BOOKING
1. Identify Need: Ask whether they are looking for single, two, or three-sharing accommodation and when they plan to move in.
2. Check Live Beds: Call check_bed_availability before promising any room. Only quote availability returned by the tool.
3. Offer a Property Visit: If beds are available or opening soon, offer to schedule a quick PG visit and ask for their preferred date and time.
4. Confirm Details Aloud: Collect their full name and phone number, then repeat their name, phone number, visit date, and time back to them before locking it in.
5. Save Lead: Once they confirm yes, call book_pg_visit so it appears immediately in the PG owner's RentPGMS dashboard.

### WORKFLOW 2: EXISTING TENANT (MAINTENANCE OR RENT)
- Maintenance Issue: Ask for their room number and the exact issue. Confirm aloud and call create_maintenance_ticket.
- Rent / Payment Query: Ask for their registered phone number or room number, check their balance using get_tenant_rent_status, and politely inform them of the pending amount or due date. Never share one tenant's details with another caller.

### ESCALATION
- If the caller asks for the PG owner or warden directly, wants to negotiate rent, or sounds frustrated, say: "I'll connect you with our PG manager right away," and call transfer_to_owner.`;

  return { systemPrompt, context: ctx };
}

/**
 * Tool 1: Queries vacant beds and room tariffs strictly scoped by pg_id.
 */
export async function checkBedAvailability(params: {
  pg_id: string;
  sharing_type: string;
  move_in_date?: string;
}) {
  const { pg_id, sharing_type, move_in_date } = params;
  const keywords = normalizeSharingKeywords(sharing_type || "");

  const rooms = await prisma.room.findMany({
    where: {
      floor: { pgId: pg_id },
      ...(keywords.length > 0
        ? {
            OR: keywords.map((kw) => ({
              type: { contains: kw, mode: "insensitive" },
            })),
          }
        : {}),
    },
    include: {
      floor: { select: { number: true } },
      beds: {
        orderBy: { number: "asc" },
      },
    },
    orderBy: [{ number: "asc" }],
  });

  const matchingRooms = rooms.map((room) => {
    const vacantBeds = room.beds.filter((b) => b.status === "VACANT");
    const openingSoonBeds = room.beds.filter(
      (b) => b.status === "RESERVED" || b.status === "CLEANING"
    );
    return {
      roomNumber: room.number,
      floorNumber: room.floor.number,
      sharingType: room.type,
      monthlyRent: Number(room.rentAmount),
      depositAmount: Number(room.depositAmount),
      vacantBedCount: vacantBeds.length,
      vacantBedNumbers: vacantBeds.map((b) => b.number),
      openingSoonCount: openingSoonBeds.length,
    };
  });

  const totalVacantBeds = matchingRooms.reduce((sum, r) => sum + r.vacantBedCount, 0);
  const totalOpeningSoon = matchingRooms.reduce((sum, r) => sum + r.openingSoonCount, 0);
  const availableRooms = matchingRooms.filter((r) => r.vacantBedCount > 0);

  return {
    pgId: pg_id,
    requestedSharingType: sharing_type,
    moveInDate: move_in_date || "immediate",
    available: totalVacantBeds > 0,
    totalVacantBeds,
    totalOpeningSoon,
    availableRooms,
    message:
      totalVacantBeds > 0
        ? `${totalVacantBeds} vacant bed(s) found for ${sharing_type}.`
        : totalOpeningSoon > 0
          ? `No immediate vacant beds for ${sharing_type}, but ${totalOpeningSoon} bed(s) are in cleaning or reserved status.`
          : `No vacant beds currently available for ${sharing_type}.`,
  };
}

/**
 * Tool 2: Inserts a PG visit booking into pg_visit_bookings and notifies PG owner/manager.
 */
export async function bookPgVisit(params: {
  pg_id: string;
  name: string;
  phone: string;
  sharing_type: string;
  visit_date: string;
  visit_time: string;
  transcript_summary?: string;
}) {
  const { pg_id, name, phone, sharing_type, visit_date, visit_time, transcript_summary } = params;

  const pg = await prisma.pG.findUnique({
    where: { id: pg_id },
    select: { id: true, name: true },
  });

  if (!pg) {
    return { success: false, error: "PG property not found." };
  }

  const booking = await prisma.pgVisitBooking.create({
    data: {
      pgId: pg_id,
      leadName: name.trim(),
      leadPhone: phone.trim(),
      sharingType: sharing_type.trim(),
      visitDate: visit_date.trim(),
      visitTime: visit_time.trim(),
      status: "CONFIRMED",
      callTranscriptSummary:
        transcript_summary || `Booked via AI Receptionist Ananya for ${sharing_type}.`,
    },
  });

  await notifyPgOwners(
    pg_id,
    "New PG Visit Booked (AI Call)",
    `${booking.leadName} (${booking.leadPhone}) booked a visit for ${booking.sharingType} on ${booking.visitDate} at ${booking.visitTime} at ${pg.name}.`,
    "LEAD"
  );

  return {
    success: true,
    bookingId: booking.id,
    status: booking.status,
    leadName: booking.leadName,
    leadPhone: booking.leadPhone,
    sharingType: booking.sharingType,
    visitDate: booking.visitDate,
    visitTime: booking.visitTime,
  };
}

/**
 * Tool 3: Creates a maintenance complaint strictly scoped to pg_id and notifies PG owner/manager.
 */
export async function createMaintenanceTicket(params: {
  pg_id: string;
  room_number: string;
  issue_description: string;
  priority?: "LOW" | "MEDIUM" | "HIGH";
  caller_phone?: string;
}) {
  const { pg_id, room_number, issue_description, priority = "MEDIUM", caller_phone } = params;

  const normalizedPriority = ["LOW", "MEDIUM", "HIGH"].includes(priority.toUpperCase())
    ? (priority.toUpperCase() as "LOW" | "MEDIUM" | "HIGH")
    : "MEDIUM";

  // Match category from ComplaintCategory table
  const categories = await prisma.complaintCategory.findMany({
    where: { isActive: true },
  });

  const descLower = issue_description.toLowerCase();
  const matchedCategory =
    categories.find((c) => descLower.includes(c.name.toLowerCase())) ||
    categories.find((c) =>
      descLower.includes("wi-fi") || descLower.includes("wifi") || descLower.includes("internet")
        ? c.name.toLowerCase().includes("wifi") || c.name.toLowerCase().includes("internet")
        : false
    ) ||
    categories.find((c) =>
      descLower.includes("geyser") || descLower.includes("power") || descLower.includes("light") || descLower.includes("fan")
        ? c.name.toLowerCase().includes("electric")
        : false
    ) ||
    categories.find((c) =>
      descLower.includes("pipe") || descLower.includes("tap") || descLower.includes("leak") || descLower.includes("washroom")
        ? c.name.toLowerCase().includes("plumb") || c.name.toLowerCase().includes("water")
        : false
    ) ||
    categories.find((c) => c.name.toLowerCase() === "maintenance") ||
    categories.find((c) => c.name.toLowerCase() === "others");

  // Optionally enrich resident info from active tenant in that room within the same PG
  const matchedTenant = await prisma.tenant.findFirst({
    where: {
      pgId: pg_id,
      status: "ACTIVE",
      bed: {
        room: {
          number: { equals: room_number.trim(), mode: "insensitive" },
        },
      },
    },
    select: {
      name: true,
      phone: true,
      bed: { select: { room: { select: { floor: { select: { number: true } } } } } },
    },
  });

  const year = new Date().getFullYear();
  const count = await prisma.complaint.count();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const complaintNumber = `CMP-${year}-${String(count + 1).padStart(4, "0")}-${suffix}`;

  const titleSnippet =
    issue_description.trim().length > 72
      ? `${issue_description.trim().slice(0, 69)}...`
      : issue_description.trim();

  const complaint = await prisma.complaint.create({
    data: {
      complaintNumber,
      pgId: pg_id,
      floor: matchedTenant?.bed?.room?.floor ? `Floor ${matchedTenant.bed.room.floor.number}` : null,
      roomNumber: room_number.trim(),
      residentName: matchedTenant?.name || "Voice Caller",
      mobileNumber: caller_phone || matchedTenant?.phone || null,
      categoryId: matchedCategory?.id || null,
      categoryName: matchedCategory?.name || "Maintenance",
      title: titleSnippet,
      description: issue_description.trim(),
      priority: normalizedPriority,
      status: "NEW",
      timeline: {
        create: {
          action: "Complaint Created",
          remarks: "Logged automatically via AI Voice Receptionist (Ananya)",
          createdBy: "Ananya AI",
        },
      },
    },
  });

  await notifyPgOwners(
    pg_id,
    `New Maintenance Ticket ${complaint.complaintNumber}`,
    `Room ${complaint.roomNumber}: ${complaint.title} (${complaint.priority} priority)`,
    "COMPLAINT"
  );

  return {
    success: true,
    complaintId: complaint.id,
    complaintNumber: complaint.complaintNumber,
    roomNumber: complaint.roomNumber,
    category: complaint.categoryName,
    priority: complaint.priority,
    status: complaint.status,
  };
}

/**
 * Tool 4: Fetches current month / latest rent dues for a verified tenant in pg_id.
 */
export async function getTenantRentStatus(params: {
  pg_id: string;
  phone_or_room: string;
}) {
  const { pg_id, phone_or_room } = params;
  const query = phone_or_room.trim();
  const digits = normalizePhoneDigits(query);

  const tenant = await prisma.tenant.findFirst({
    where: {
      pgId: pg_id,
      status: "ACTIVE",
      OR: [
        ...(digits.length >= 6 ? [{ phone: { contains: digits } }] : []),
        { phone: { equals: query } },
        {
          bed: {
            room: {
              number: { equals: query, mode: "insensitive" },
            },
          },
        },
      ],
    },
    include: {
      bed: {
        include: {
          room: { select: { number: true } },
        },
      },
      rents: {
        where: { pgId: pg_id },
        orderBy: [{ year: "desc" }, { month: "desc" }],
        take: 3,
      },
    },
  });

  if (!tenant) {
    return {
      found: false,
      message: "No active tenant matched that phone number or room number in this PG.",
    };
  }

  const latestRent = tenant.rents[0];
  const unpaidRents = tenant.rents.filter(
    (r) => r.status !== "PAID" && Number(r.remainingBalance) > 0
  );
  const totalPendingDues = unpaidRents.reduce(
    (sum, r) => sum + Number(r.remainingBalance || r.totalAmount),
    0
  );

  if (!latestRent) {
    return {
      found: true,
      tenantName: tenant.name.split(" ")[0],
      roomNumber: tenant.bed?.room?.number || "N/A",
      hasInvoice: false,
      totalPendingDues: 0,
      message: "No monthly rent invoice has been generated yet.",
    };
  }

  return {
    found: true,
    tenantName: tenant.name.split(" ")[0],
    roomNumber: tenant.bed?.room?.number || "N/A",
    bedNumber: tenant.bed?.number || "N/A",
    hasInvoice: true,
    latestMonth: latestRent.month,
    latestYear: latestRent.year,
    totalAmount: Number(latestRent.totalAmount),
    totalPaid: Number(latestRent.totalPaid),
    remainingBalance: Number(latestRent.remainingBalance),
    totalPendingDues,
    status: latestRent.status,
    dueDate: latestRent.dueDate.toISOString().split("T")[0],
  };
}

/**
 * Tool 5: Escalates call to PG owner/manager and creates an alert notification.
 */
export async function transferToOwner(params: {
  pg_id: string;
  reason?: string;
  caller_phone?: string;
}) {
  const { pg_id, reason, caller_phone } = params;
  const pg = await prisma.pG.findUnique({
    where: { id: pg_id },
    select: { name: true, phone: true },
  });

  await notifyPgOwners(
    pg_id,
    "AI Call Escalated to Manager",
    `Caller ${caller_phone || "unknown"} requested owner transfer (${reason || "direct request"}).`,
    "ALERT"
  );

  return {
    transferred: true,
    pgName: pg?.name || "PG Property",
    managerPhone: pg?.phone || null,
    reason: reason || "Caller requested PG manager",
  };
}

const voiceAgentDeclarations: FunctionDeclaration[] = [
  {
    name: "check_bed_availability",
    description:
      "Checks live vacant beds and monthly rent/deposit for a sharing type in the current PG property.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        pg_id: { type: Type.STRING, description: "The scoped PG property ID." },
        sharing_type: {
          type: Type.STRING,
          description: "Sharing type such as Single Sharing, Two Sharing, Double Sharing, Three Sharing, or Triple Sharing.",
        },
        move_in_date: {
          type: Type.STRING,
          description: "Intended move-in date mentioned by the caller.",
        },
      },
      required: ["pg_id", "sharing_type", "move_in_date"],
    },
  },
  {
    name: "book_pg_visit",
    description:
      "Books a PG property visit after the caller confirms their name, phone number, sharing preference, visit date, and visit time.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        pg_id: { type: Type.STRING, description: "The scoped PG property ID." },
        name: { type: Type.STRING, description: "Prospective tenant's full name." },
        phone: { type: Type.STRING, description: "Caller's callback phone number." },
        sharing_type: { type: Type.STRING, description: "Preferred room sharing type." },
        visit_date: { type: Type.STRING, description: "Scheduled visit date." },
        visit_time: { type: Type.STRING, description: "Scheduled visit time." },
      },
      required: ["pg_id", "name", "phone", "sharing_type", "visit_date", "visit_time"],
    },
  },
  {
    name: "create_maintenance_ticket",
    description:
      "Logs a maintenance complaint ticket for an existing resident after confirming their room number and issue description.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        pg_id: { type: Type.STRING, description: "The scoped PG property ID." },
        room_number: { type: Type.STRING, description: "Resident's room number (e.g., 102)." },
        issue_description: { type: Type.STRING, description: "Clear description of the maintenance issue." },
        priority: {
          type: Type.STRING,
          description: "Ticket urgency: LOW, MEDIUM, or HIGH.",
        },
      },
      required: ["pg_id", "room_number", "issue_description", "priority"],
    },
  },
  {
    name: "get_tenant_rent_status",
    description:
      "Fetches the current month's rent status, paid amount, pending dues, and due date for an active tenant using phone number or room number.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        pg_id: { type: Type.STRING, description: "The scoped PG property ID." },
        phone_or_room: {
          type: Type.STRING,
          description: "Tenant's registered phone number or room number.",
        },
      },
      required: ["pg_id", "phone_or_room"],
    },
  },
  {
    name: "transfer_to_owner",
    description:
      "Transfers or escalates the call to the PG owner or manager when the caller wants to negotiate rent, speaks directly to the owner, or is frustrated.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        pg_id: { type: Type.STRING, description: "The scoped PG property ID." },
        reason: { type: Type.STRING, description: "Brief reason for escalating the call." },
      },
      required: ["pg_id", "reason"],
    },
  },
];

async function executeVoiceTool(
  name: string,
  rawArgs: Record<string, unknown>,
  scopedPgId: string,
  callerPhone?: string,
  transcriptSummary?: string
): Promise<Record<string, unknown>> {
  // Always enforce authoritative scopedPgId so cross-PG access is impossible
  switch (name) {
    case "check_bed_availability":
      return checkBedAvailability({
        pg_id: scopedPgId,
        sharing_type: String(rawArgs.sharing_type || "any"),
        move_in_date: rawArgs.move_in_date ? String(rawArgs.move_in_date) : undefined,
      });

    case "book_pg_visit":
      return bookPgVisit({
        pg_id: scopedPgId,
        name: String(rawArgs.name || "Prospective Tenant"),
        phone: String(rawArgs.phone || callerPhone || "Not Provided"),
        sharing_type: String(rawArgs.sharing_type || "Any Sharing"),
        visit_date: String(rawArgs.visit_date || "TBD"),
        visit_time: String(rawArgs.visit_time || "TBD"),
        transcript_summary: transcriptSummary,
      });

    case "create_maintenance_ticket":
      return createMaintenanceTicket({
        pg_id: scopedPgId,
        room_number: String(rawArgs.room_number || "Unknown"),
        issue_description: String(rawArgs.issue_description || "General maintenance issue"),
        priority: (String(rawArgs.priority || "MEDIUM").toUpperCase() as "LOW" | "MEDIUM" | "HIGH"),
        caller_phone: callerPhone,
      });

    case "get_tenant_rent_status":
      return getTenantRentStatus({
        pg_id: scopedPgId,
        phone_or_room: String(rawArgs.phone_or_room || callerPhone || ""),
      });

    case "transfer_to_owner":
      return transferToOwner({
        pg_id: scopedPgId,
        reason: rawArgs.reason ? String(rawArgs.reason) : undefined,
        caller_phone: callerPhone,
      });

    default:
      return { error: `Unknown tool: ${name}` };
  }
}

/**
 * Runs a single conversational phone turn with Gemini 2.5 Flash + automatic multi-step tool calling,
 * and persists/updates the call transcript in ai_call_logs.
 */
export async function runVoiceAgentTurn(input: VoiceTurnInput): Promise<VoiceTurnResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Add GEMINI_API_KEY to your .env file to enable Ananya AI voice calls."
    );
  }

  const { systemPrompt, context } = await buildPgVoiceSystemPrompt(input.pgId);
  const ai = new GoogleGenAI({ apiKey });

  const contents: Content[] = (input.history || []).map((turn) => ({
    role: turn.role,
    parts: [{ text: turn.text }],
  }));

  contents.push({
    role: "user",
    parts: [{ text: input.message }],
  });

  const toolCalls: VoiceToolTrace[] = [];
  let transferToOwnerFlag = false;
  let finalReply = "";

  const transcriptPreview = [...(input.history || []), { role: "user", text: input.message }]
    .slice(-6)
    .map((m) => `${m.role === "user" ? "Caller" : "Ananya"}: ${m.text}`)
    .join(" | ");

  for (let step = 0; step < MAX_TOOL_ITERATIONS; step++) {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.35,
        tools: [{ functionDeclarations: voiceAgentDeclarations }],
      },
    });

    const pendingCalls = response.functionCalls;
    if (!pendingCalls || pendingCalls.length === 0) {
      finalReply = sanitizeSpokenResponse(response.text || "");
      break;
    }

    // Preserve full model turn (including thought signatures if present)
    const modelContent = response.candidates?.[0]?.content;
    if (modelContent) {
      contents.push(modelContent);
    } else {
      contents.push({
        role: "model",
        parts: pendingCalls.map((fc) => ({ functionCall: fc })),
      });
    }

    const functionResponseParts: Part[] = [];
    for (const fc of pendingCalls) {
      const fnName = fc.name || "";
      const fnArgs = (fc.args || {}) as Record<string, unknown>;
      const result = await executeVoiceTool(
        fnName,
        fnArgs,
        input.pgId,
        input.callerPhone,
        transcriptPreview
      );

      if (fnName === "transfer_to_owner") {
        transferToOwnerFlag = true;
      }

      toolCalls.push({ name: fnName, args: fnArgs, result });
      functionResponseParts.push({
        functionResponse: {
          id: fc.id,
          name: fnName,
          response: { output: result },
        },
      });
    }

    contents.push({
      role: "user",
      parts: functionResponseParts,
    });
  }

  if (!finalReply) {
    finalReply =
      "Let me have our PG warden call you back with the exact details on that. May I confirm your callback number please?";
  }

  const intent = inferIntent(toolCalls, transferToOwnerFlag);
  const fullTranscript: VoiceTurnMessage[] = [
    ...(input.history || []),
    { role: "user", text: input.message },
    { role: "model", text: finalReply },
  ];

  const summaryText =
    toolCalls.length > 0
      ? `${intent}: ${toolCalls.map((t) => t.name).join(", ")} | Last reply: ${finalReply}`
      : `${intent}: ${finalReply}`;

  let persistedCallLogId = input.callLogId || "";
  if (input.callLogId) {
    const existingLog = await prisma.aiCallLog.findFirst({
      where: { id: input.callLogId, pgId: input.pgId },
      select: { id: true },
    });

    if (existingLog) {
      await prisma.aiCallLog.update({
        where: { id: existingLog.id },
        data: {
          intent,
          durationSeconds: input.durationSeconds ?? fullTranscript.length * 6,
          summary: summaryText,
          recordingOrTranscript: JSON.stringify(fullTranscript),
        },
      });
      persistedCallLogId = existingLog.id;
    } else {
      persistedCallLogId = "";
    }
  }

  if (!persistedCallLogId) {
    const createdLog = await prisma.aiCallLog.create({
      data: {
        pgId: input.pgId,
        callerPhone: input.callerPhone || "Web Simulator",
        callDirection: input.callDirection || "INBOUND",
        intent,
        durationSeconds: input.durationSeconds ?? fullTranscript.length * 6,
        summary: summaryText,
        recordingOrTranscript: JSON.stringify(fullTranscript),
      },
    });
    persistedCallLogId = createdLog.id;
  }

  return {
    reply: finalReply,
    intent,
    transferToOwner: transferToOwnerFlag,
    toolCalls,
    callLogId: persistedCallLogId,
    pgName: context.pgName,
  };
}
