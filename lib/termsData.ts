export interface TermSection {
  id: string;
  title: string;
  summary: string;
  details: string[];
}

export interface TermsDocument {
  title: string;
  subtitle: string;
  lastUpdated: string;
  version: string;
  category: "tenant" | "owner" | "privacy";
  highlights: string[];
  sections: TermSection[];
}

export const TENANT_REGISTRY_TERMS: TermsDocument = {
  title: "Tenant Registry Terms & Conditions",
  subtitle: "Terms of Stay, Resident Identity Governance & Mobile Data Usage Policy",
  lastUpdated: "August 5, 2026",
  version: "v2.4-Tenant",
  category: "tenant",
  highlights: [
    "Strict Zero Data Sale Guarantee: Your identity and personal information are NEVER sold to advertisers or third-party brokers.",
    "Data Sanitization & Encryption: Aadhaar, PAN, and identity details are sanitized, masked, and secured in our Tenant Identity Vault.",
    "Mobile-First Service Optimization: Data is processed strictly to deliver instant mobile rent receipts, WhatsApp bill updates, and digital check-ins.",
    "Decoupled Rights: Your resident rights are independent and stored separately from property owner commercial terms."
  ],
  sections: [
    {
      id: "tenant-identity-sanitization",
      title: "1. Resident Identity & Data Sanitization",
      summary: "How we collect, sanitize, and safeguard resident identification information.",
      details: [
        "1.1. When completing your Tenant Registry onboarding, you agree to provide true, current, and accurate identification details (such as Full Name, Mobile Number, Government ID like Aadhaar/PAN, Emergency Contact, and Occupation).",
        "1.2. All sensitive government identity numbers (Aadhaar, PAN, Passport) are automatically sanitized and truncated before storage. Full Aadhaar numbers are masked in accordance with national regulations.",
        "1.3. Your document uploads are stored inside the encrypted RentPGMS Tenant Identity Vault using AES-256 military-grade encryption at rest.",
        "1.4. You retain ownership of your identity. You may request verification logs or update outdated contact information at any time through your resident profile."
      ]
    },
    {
      id: "zero-data-sale-guarantee",
      title: "2. Absolute 'No Data Sale' Guarantee",
      summary: "Our binding commitment that resident data is never monetized.",
      details: [
        "2.1. RentPGMS DOES NOT sell, rent, license, trade, or share resident personal data to third-party ad networks, telemetry brokers, credit markups, or telemarketing agencies.",
        "2.2. Your contact information (phone number, email address) will never be subjected to spam campaigns or sold for external commercial gain.",
        "2.3. Data is disclosed only under strictly enforced statutory court orders or verified police verification requests as mandated by local municipal law."
      ]
    },
    {
      id: "mobile-experience-purpose",
      title: "3. Best Mobile Experience & Usage Purpose",
      summary: "Why your data is collected and how it enhances your PG stay experience.",
      details: [
        "3.1. Purpose of Data Use: Your resident data is collected exclusively to provide you with a high-precision, seamless mobile accommodation experience.",
        "3.2. Automated Mobile Invoicing: We process transaction details to generate instant dynamic UPI payment QR codes and issue downloadable PDF rent receipts directly to your mobile device.",
        "3.3. Meta WhatsApp Communications: Transaction notifications, due date alerts, and digital gate keys are delivered via official WhatsApp Cloud API channels to ensure immediate delivery on your mobile phone.",
        "3.4. Maintenance & Support: Your registered contact details allow instant messaging between you and property caretakers for speedy resolution of room maintenance complaints."
      ]
    },
    {
      id: "occupancy-code-of-conduct",
      title: "4. Accommodation Rules & Resident Conduct",
      summary: "Standard code of conduct and occupancy guidelines for residents.",
      details: [
        "4.1. Residents must adhere to property quiet hours, cleanliness standards, and non-disruptive behavior within the PG premises.",
        "4.2. Subletting, unauthorized guest overnight stays without prior management notice, or illegal activities on property premises are strictly prohibited.",
        "4.3. Residents are responsible for keeping allocated rooms, furnishings, and shared utility equipment (Wi-Fi, water purifiers, washing machines) in clean condition."
      ]
    },
    {
      id: "rent-payment-terms",
      title: "5. Rent Payment, Deposits & Refunds",
      summary: "Financial schedules, security deposits, and settlement protocols.",
      details: [
        "5.1. Rent is due on the scheduled billing date each month (e.g., 1st to 5th of every month) as specified in your rental agreement.",
        "5.2. Payments made via dynamic UPI QRs or bank transfers inside the app automatically trigger an instant digital receipt. Keep your digital receipts for accounting verification.",
        "5.3. Security deposit refunds are governed by your individual property agreement terms, less any verified damages or outstanding utility/rent dues upon move-out."
      ]
    },
    {
      id: "data-retention-deletion",
      title: "6. Data Retention & Exit Protocols",
      summary: "What happens to your data when you vacate the accommodation.",
      details: [
        "6.1. Upon vacating the property and obtaining financial clearance from the property owner, your active tenant profile status will be updated to 'Vacated'.",
        "6.2. Historical financial ledger entries (invoices, receipt records) are retained for 3 years strictly for accounting and tax audit compliance, after which personal markers are anonymized.",
        "6.3. You may submit a written data purge request to privacy@rentpgms.com upon move-out to remove unneeded identity document copies."
      ]
    }
  ]
};

export const OWNER_REGISTRY_TERMS: TermsDocument = {
  title: "Owner Registry Terms & Conditions",
  subtitle: "Property Management Master Service Agreement, Financial Settlement & Data Governance",
  lastUpdated: "August 5, 2026",
  version: "v2.4-Owner",
  category: "owner",
  highlights: [
    "Data Governance & Autonomy: Property owner data and operational records remain strictly confidential and proprietary.",
    "Zero Third-Party Commercial Exploitation: Owner portfolio data, income records, and property lists are NEVER sold or shared with competing brokers.",
    "Automated Dynamic UPI Reconciliation: Platform enables direct landlord settlement with automated ledger bookkeeping.",
    "Independent Governance: Owner commercial terms are completely decoupled from tenant personal privacy rights."
  ],
  sections: [
    {
      id: "owner-property-registration",
      title: "1. Property & Owner Onboarding",
      summary: "Owner registration requirements, property verification, and listing accuracy.",
      details: [
        "1.1. As a PG Owner or Property Manager, you warrant that you possess legal authority to list, lease, and manage the properties, buildings, rooms, and beds added to your RentPGMS dashboard.",
        "1.2. Owners are responsible for maintaining accurate bed inventory, rental pricing, security deposit terms, and building amenities.",
        "1.3. RentPGMS reserves the right to suspend property accounts that engage in fraudulent listings, double-booking scams, or unverified property claims."
      ]
    },
    {
      id: "owner-data-privacy-no-sale",
      title: "2. Owner Data Governance & Zero Data Sale Policy",
      summary: "Protection of owner financial ledgers, tenant lists, and commercial data.",
      details: [
        "2.1. Confidentiality of Revenue Data: Financial revenue records, collection figures, occupancy rates, and banking credentials are kept strictly confidential.",
        "2.2. Zero Data Sale Guarantee: RentPGMS guarantees that owner business analytics, resident lists, rental pricing, and property locations will NEVER be sold, rented, or distributed to third-party commercial databases or real-estate brokers.",
        "2.3. Telemetry & Analytics: Platform usage analytics are strictly aggregated and sanitized to optimize server performance and system throughput."
      ]
    },
    {
      id: "upi-reconciliation-finance",
      title: "3. Dynamic UPI Payment Reconciliation & Banking",
      summary: "How payment reconciliation, dynamic QRs, and cashflow tracking function.",
      details: [
        "3.1. Direct Settlement: Dynamic UPI QR generation routes payments directly to your designated bank account or UPI Virtual Payment Address (VPA). RentPGMS does not hold tenant funds in escrow unless explicitly requested.",
        "3.2. Transaction Reconciliation: The platform matches digital payment webhooks with outstanding tenant rent invoices. Owners remain responsible for validating offline cash transactions.",
        "3.3. Financial Accuracy: RentPGMS is not liable for bank gateway downtime, failed UPI network switches, or invalid VPA entries provided by the property owner."
      ]
    },
    {
      id: "meta-whatsapp-compliance",
      title: "4. WhatsApp Cloud API Integration & Communication Rules",
      summary: "Guidelines for dispatching automated rent reminders and notices.",
      details: [
        "4.1. Meta Compliance: Automated WhatsApp messages dispatched via RentPGMS rely on approved Meta Cloud API templates.",
        "4.2. Spam Prevention: Owners agree not to utilize automated dispatch tools for unsolicited promotional marketing, aggressive harassment, or illegal outreach.",
        "4.3. Message Rates: Automated reminders are rate-limited to ensure high delivery scores and maintain WhatsApp business compliance."
      ]
    },
    {
      id: "tenant-data-handling-by-owner",
      title: "5. Responsible Tenant Data Handling by Owners",
      summary: "Owner obligations regarding tenant KYC and identity protection.",
      details: [
        "5.1. Limited Use: Property owners receive access to tenant registration details solely for lease execution, room allocation, background check verification, and emergency safety.",
        "5.2. Prohibition of External Sharing: Owners shall not export, publish, or sell tenant identity documents, contact numbers, or photos to external parties or third-party marketing databases.",
        "5.3. Police Verification: Owners are solely responsible for filing required resident police verification forms with municipal authorities as mandated by state laws."
      ]
    },
    {
      id: "service-availability-sla",
      title: "6. Platform Service SLA & Intellectual Property",
      summary: "System availability guarantees, software maintenance, and IP rights.",
      details: [
        "6.1. Availability: RentPGMS strives for a 99.9% uptime SLA across web dashboard services, database servers, and dynamic payment links.",
        "6.2. Intellectual Property: All software, interface designs, trade marks, code, and algorithms powering RentPGMS belong exclusively to RentPGMS Platform.",
        "6.3. Termination: Either party may terminate account services with 30 days written notice. Property owners may export full CSV data ledgers before account closure."
      ]
    }
  ]
};

export const PRIVACY_AND_DATA_POLICY: TermsDocument = {
  title: "Privacy & Data Protection Policy",
  subtitle: "Comprehensive Data Protection Framework, Sanitization Protocol & Zero Monetization Standard",
  lastUpdated: "August 5, 2026",
  version: "v3.1-Privacy",
  category: "privacy",
  highlights: [
    "Military-Grade Encryption: End-to-end data encryption using AES-256 for documents and TLS 1.3 in transit.",
    "Identity Masking: Government IDs (Aadhaar/PAN) are automatically sanitized and truncated prior to storage.",
    "Absolute Zero-Sale Standard: Zero telemetry sale, zero broker sharing, zero advertising monetization.",
    "Purpose-Bound Mobile Processing: Data processing restricted to delivering optimal mobile PG management services."
  ],
  sections: [
    {
      id: "data-collection-scope",
      title: "1. Data Collection Scope & Architecture",
      summary: "What data we collect from Tenants and Owners and how it is compartmentalized.",
      details: [
        "1.1. Tenant Data Collected: Name, mobile number, email address, date of birth, emergency contact, occupation, room allocation history, payment transaction logs, and sanitized government ID documents.",
        "1.2. Owner Data Collected: Name, business entity details, contact number, property addresses, room inventory schema, dynamic UPI VPA details, and financial collection history.",
        "1.3. Data Compartmentalization: Tenant identity structures are strictly separated from Owner commercial records to ensure independent privacy governance."
      ]
    },
    {
      id: "sanitization-and-encryption",
      title: "2. Identity Sanitization & Security Vault",
      summary: "Technical safeguards implemented to protect sensitive identity data.",
      details: [
        "2.1. Automatic Masking: Systems automatically redact the first 8 digits of Aadhaar numbers upon form submission (e.g. XXXX-XXXX-1234).",
        "2.2. Vault Encryption: Document uploads (ID cards, rent agreements) are stored in secure S3 buckets with server-side AES-256 encryption.",
        "2.3. Strict Access Control: Access to tenant identity documents is limited exclusively to authorized property managers for verification purposes."
      ]
    },
    {
      id: "zero-monetization-guarantee",
      title: "3. Complete Non-Monetization & Non-Sale Pledge",
      summary: "Our legally binding promise to keep your personal data unmonetized.",
      details: [
        "3.1. We DO NOT monetise user data. We do not run third-party advertising networks, affiliate tracking scripts, or ad retargeting pixels inside RentPGMS.",
        "3.2. Data is NEVER sold, rented, leased, or traded to credit bureaus, insurance telemarketers, real estate brokers, or consumer data aggregators.",
        "3.3. Revenue Model: RentPGMS generates revenue solely through software subscription fees paid by property owners for platform utilization."
      ]
    },
    {
      id: "tenant-mobile-experience",
      title: "4. Best Mobile Experience Optimization",
      summary: "How data processing empowers mobile ease-of-use for tenants.",
      details: [
        "4.1. Mobile Check-In: Processed data enables 60-second digital onboarding directly from smartphone web browsers without paper forms.",
        "4.2. Instant Mobile Invoices: Digital rent receipts, payment status, and breakdown details are instantly viewable on iOS and Android viewports.",
        "4.3. Automated Reminders: Rent notifications and complaint resolution updates are sent directly to your smartphone via WhatsApp."
      ]
    }
  ]
};
