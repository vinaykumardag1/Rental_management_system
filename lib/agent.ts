import prisma from "@/lib/prisma";
import crypto from "crypto";
import { antigravityPrompt } from "./antigravityPrompt";

export interface AgentConfig {
  name: string;
  description: string;
  systemPrompt: string;
  tools?: any[];
}

export class Agent {
  name: string;
  description: string;
  systemPrompt: string;
  tools: any[];

  constructor(config: AgentConfig) {
    this.name = config.name;
    this.description = config.description;
    this.systemPrompt = config.systemPrompt;
    this.tools = config.tools || [];
  }

  async run(input: string): Promise<string> {
    const text = input.trim();
    const lowerText = text.toLowerCase();

    try {
      // 1. HELP / LIST CAPABILITIES
      if (lowerText === "help" || lowerText.includes("what can you do") || lowerText.includes("capabilities")) {
        return JSON.stringify({
          success: true,
          output: "I am your Rental/PG Management AI assistant. I can help you with:\n" +
            "1. Generating QR codes for rooms (e.g., 'generate qr code for PG <pgId> room <roomNum>')\n" +
            "2. Listing QR codes (e.g., 'list qr codes for PG <pgId>')\n" +
            "3. Deleting QR codes (e.g., 'delete qr code <id>')\n" +
            "4. Registering complaints (e.g., 'file complaint in PG <pgId> room <roomNum> title \"Plumbing issue\" description \"Leaking pipe\" resident \"John\" phone \"9876543210\"')\n" +
            "5. Listing complaints (e.g., 'list complaints for PG <pgId>')\n" +
            "6. Logging expenses (e.g., 'log expense for PG <pgId> title \"Cook Salary\" amount 15000 category \"StaffSalary\"')"
        });
      }

      // 2. GENERATE QR CODE
      if (lowerText.includes("generate qr") || lowerText.includes("create qr") || lowerText.includes("new qr")) {
        const pgIdMatch = text.match(/pg\s+([a-f0-9\-]+)/i) || text.match(/property\s+([a-f0-9\-]+)/i);
        const roomMatch = text.match(/room\s+(\w+)/i);
        const floorMatch = text.match(/floor\s+(\w+)/i);
        const buildingMatch = text.match(/building\s+([^\n,]+)/i);

        if (!pgIdMatch) {
          return JSON.stringify({
            success: false,
            error: "Missing PG/Property ID. Please specify like 'PG <id>'."
          });
        }
        const pgId = pgIdMatch[1];
        const roomNumber = roomMatch ? roomMatch[1] : "General";
        const floor = floorMatch ? floorMatch[1] : "1";
        const building = buildingMatch ? buildingMatch[1].trim() : "Main";
        const token = crypto.randomUUID();
        const qrImage = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(token)}`;

        // Verify PG exists
        const pgExists = await prisma.pG.findUnique({ where: { id: pgId } });
        if (!pgExists) {
          return JSON.stringify({ success: false, error: `PG with ID '${pgId}' not found.` });
        }

        const qrCode = await prisma.qRCode.create({
          data: {
            propertyId: pgId,
            roomNumber,
            floor,
            building,
            token,
            qrImage
          }
        });

        return JSON.stringify({
          success: true,
          output: `Successfully generated QR Code for Room ${roomNumber} (Floor ${floor}, Building ${building}).`,
          data: qrCode
        });
      }

      // 3. LIST QR CODES
      if (lowerText.includes("list qr") || lowerText.includes("show qr") || lowerText.includes("get qr")) {
        const pgIdMatch = text.match(/pg\s+([a-f0-9\-]+)/i) || text.match(/property\s+([a-f0-9\-]+)/i);
        if (!pgIdMatch) {
          return JSON.stringify({ success: false, error: "Missing PG/Property ID. Please specify like 'PG <id>'." });
        }
        const pgId = pgIdMatch[1];

        const qrCodes = await prisma.qRCode.findMany({
          where: { propertyId: pgId },
          orderBy: { createdAt: "desc" }
        });

        return JSON.stringify({
          success: true,
          output: `Found ${qrCodes.length} QR Code(s) for PG ID ${pgId}.`,
          data: qrCodes
        });
      }

      // 4. DELETE QR CODE
      if (lowerText.includes("delete qr") || lowerText.includes("remove qr")) {
        const idMatch = text.match(/id\s+([a-f0-9\-]+)/i) || text.match(/code\s+([a-f0-9\-]+)/i) || text.match(/qr\s+([a-f0-9\-]+)/i);
        if (!idMatch) {
          return JSON.stringify({ success: false, error: "Missing QR Code ID. Please specify like 'id <uuid>'." });
        }
        const qrId = idMatch[1];

        const deleted = await prisma.qRCode.delete({
          where: { id: qrId }
        });

        return JSON.stringify({
          success: true,
          output: `Successfully deleted QR Code with ID ${qrId}.`,
          data: deleted
        });
      }

      // 5. REGISTER COMPLAINT
      if (lowerText.includes("complaint") && (lowerText.includes("file") || lowerText.includes("register") || lowerText.includes("add") || lowerText.includes("new"))) {
        const pgIdMatch = text.match(/pg\s+([a-f0-9\-]+)/i);
        const roomMatch = text.match(/room\s+(\w+)/i);
        const titleMatch = text.match(/title\s+["']([^"']+)["']/i) || text.match(/title\s+(\w+)/i);
        const descMatch = text.match(/description\s+["']([^"']+)["']/i) || text.match(/desc\s+["']([^"']+)["']/i);
        const residentMatch = text.match(/resident\s+["']([^"']+)["']/i) || text.match(/name\s+["']([^"']+)["']/i) || text.match(/resident\s+(\w+)/i);
        const phoneMatch = text.match(/phone\s+["']([^"']+)["']/i) || text.match(/phone\s+(\d+)/i) || text.match(/mobile\s+(\d+)/i);

        if (!pgIdMatch) {
          return JSON.stringify({ success: false, error: "Missing PG ID. Please specify like 'PG <id>'." });
        }
        if (!roomMatch) {
          return JSON.stringify({ success: false, error: "Missing room number. Please specify like 'room <number>'." });
        }

        const pgId = pgIdMatch[1];
        const roomNumber = roomMatch[1];
        const title = titleMatch ? titleMatch[1] : "Maintenance Issue";
        const description = descMatch ? descMatch[1] : "Reported via AI agent";
        const residentName = residentMatch ? residentMatch[1] : "Resident";
        const mobileNumber = phoneMatch ? phoneMatch[1] : null;

        // Verify PG exists
        const pgExists = await prisma.pG.findUnique({ where: { id: pgId } });
        if (!pgExists) {
          return JSON.stringify({ success: false, error: `PG with ID '${pgId}' not found.` });
        }

        const count = await prisma.complaint.count({ where: { pgId } });
        const complaintNumber = `COMP-${pgId.substring(0, 4).toUpperCase()}-${1000 + count + 1}`;

        const complaint = await prisma.complaint.create({
          data: {
            complaintNumber,
            pgId,
            roomNumber,
            residentName,
            mobileNumber,
            title,
            description,
            categoryName: "General",
            priority: "MEDIUM",
            status: "NEW"
          }
        });

        return JSON.stringify({
          success: true,
          output: `Successfully registered complaint ${complaintNumber} for Room ${roomNumber}.`,
          data: complaint
        });
      }

      // 6. LIST COMPLAINTS
      if (lowerText.includes("list complaint") || lowerText.includes("show complaint") || lowerText.includes("get complaint")) {
        const pgIdMatch = text.match(/pg\s+([a-f0-9\-]+)/i);
        if (!pgIdMatch) {
          return JSON.stringify({ success: false, error: "Missing PG ID. Please specify like 'PG <id>'." });
        }
        const pgId = pgIdMatch[1];

        const complaints = await prisma.complaint.findMany({
          where: { pgId },
          orderBy: { createdAt: "desc" }
        });

        return JSON.stringify({
          success: true,
          output: `Found ${complaints.length} complaint(s) for PG ID ${pgId}.`,
          data: complaints
        });
      }

      // 7. LOG EXPENSE
      if (lowerText.includes("log expense") || lowerText.includes("add expense") || lowerText.includes("new expense")) {
        const pgIdMatch = text.match(/pg\s+([a-f0-9\-]+)/i);
        const titleMatch = text.match(/title\s+["']([^"']+)["']/i) || text.match(/title\s+(\w+)/i);
        const amountMatch = text.match(/amount\s+(\d+(?:\.\d+)?)/i);
        const categoryMatch = text.match(/category\s+["']([^"']+)["']/i) || text.match(/category\s+(\w+)/i);
        const descMatch = text.match(/description\s+["']([^"']+)["']/i) || text.match(/desc\s+["']([^"']+)["']/i);

        if (!pgIdMatch) {
          return JSON.stringify({ success: false, error: "Missing PG ID. Please specify like 'PG <id>'." });
        }
        if (!amountMatch) {
          return JSON.stringify({ success: false, error: "Missing expense amount. Please specify like 'amount <val>'." });
        }

        const pgId = pgIdMatch[1];
        const title = titleMatch ? titleMatch[1] : "Other Expense";
        const amount = parseFloat(amountMatch[1]);
        const category = categoryMatch ? categoryMatch[1] : "Others";
        const description = descMatch ? descMatch[1] : "Logged via AI agent";

        // Verify PG exists
        const pgExists = await prisma.pG.findUnique({ where: { id: pgId } });
        if (!pgExists) {
          return JSON.stringify({ success: false, error: `PG with ID '${pgId}' not found.` });
        }

        const expense = await prisma.expense.create({
          data: {
            pgId,
            title,
            amount,
            category,
            description,
            date: new Date()
          }
        });

        return JSON.stringify({
          success: true,
          output: `Successfully logged expense of ₹${amount} under category '${category}' for PG ID ${pgId}.`,
          data: expense
        });
      }

      // 8. LIST EXPENSES
      if (lowerText.includes("list expense") || lowerText.includes("show expense") || lowerText.includes("get expense")) {
        const pgIdMatch = text.match(/pg\s+([a-f0-9\-]+)/i);
        if (!pgIdMatch) {
          return JSON.stringify({ success: false, error: "Missing PG ID. Please specify like 'PG <id>'." });
        }
        const pgId = pgIdMatch[1];

        const expenses = await prisma.expense.findMany({
          where: { pgId },
          orderBy: { date: "desc" }
        });

        return JSON.stringify({
          success: true,
          output: `Found ${expenses.length} expense(s) for PG ID ${pgId}.`,
          data: expenses
        });
      }

      // Default fallback
      return JSON.stringify({
        success: true,
        output: `I parsed your input: "${text}". I support operations like "generate qr code", "list qr codes", "delete qr code", "file complaint", "list complaints", "log expense", and "list expenses". Please refer to 'help' for details.`
      });

    } catch (err: any) {
      console.error("Agent error:", err);
      return JSON.stringify({
        success: false,
        error: err?.message || "An unexpected error occurred in the agent."
      });
    }
  }
}

export const myAgent = new Agent({
  name: "NextJS Assistant",
  description: "Helps with AI tasks inside Next.js",
  systemPrompt: antigravityPrompt,
  tools: [],
});
