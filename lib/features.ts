export interface PlatformFeature {
  id: string;
  name: string;
  description: string;
}

export const PLATFORM_FEATURES: PlatformFeature[] = [
  {
    id: "WHATSAPP",
    name: "WhatsApp Integrations",
    description: "Automated WhatsApp notifications, invoice reminders, and digital receipt delivery via Meta Cloud API.",
  },
  {
    id: "STAFF_MANAGEMENT",
    name: "Staff Management & Payroll",
    description: "Delegated staff accounts, daily attendance tracker, cook/cleaner schedules, and payroll ledger.",
  },
];
