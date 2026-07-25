import { QrCode, MessageSquare, FileText, Wrench } from "lucide-react";

export const problemPoints = [
  {
    title: "Manual UPI Payment Verification",
    problem: "Landlords waste hours matching bank account statements against WhatsApp screenshot receipts sent by tenants.",
    solution: "RentPGMS auto-reconciles UPI payments instantly with unique dynamic QRs tied to every invoice.",
    icon: QrCode,
    iconColor: "text-rose-500"
  },
  {
    title: "Uncontrolled Overdue Balances",
    problem: "Without persistent, polite reminders, tenants forget rent due dates, crippling your monthly cash flow.",
    solution: "Meta-approved WhatsApp Cloud API sends automated pre-due & post-due reminders with instant pay links.",
    icon: MessageSquare,
    iconColor: "text-rose-500"
  },
  {
    title: "Fragmented Spreadsheet Records",
    problem: "Managing multiple PGs across Excel sheets leads to missed security deposits, wrong room counts, and lost documents.",
    solution: "A unified cloud portal maps every single room, bed, tenant KYC, and ledger entry in real-time.",
    icon: FileText,
    iconColor: "text-rose-500"
  },
  {
    title: "Unmanaged Maintenance Chaos",
    problem: "Tenant complaints regarding Wi-Fi, plumbing, or AC get lost in WhatsApp chats, leading to tenant churn.",
    solution: "Structured digital ticketing forwards maintenance tasks directly to property managers with SLA tracking.",
    icon: Wrench,
    iconColor: "text-rose-500"
  }
];
