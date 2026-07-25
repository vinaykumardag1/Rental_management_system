import { useMemo } from "react";

const plans = useMemo(() => [
    {
        title: "Starter Pack",
        badge: "Small Landlords & Single PG",
        desc: "Ideal for landlords managing independent properties or single-building hostels.",
        priceMonthly: 999,
        priceAnnual: 799,
        limits: { pgs: "Up to 2 Properties", tenants: "50 Active Residents" },
        features: [
            "Up to 2 PG Properties (50 Beds)",
            "Automated UPI Dynamic QR Generator",
            "WhatsApp Payment Reminders",
            "Digital Resident Registration Links",
            "Rent Collection & Dues Tracker",
            "Basic Maintenance Ticket System",
            "CSV Data Export & Receipts"
        ],
        cta: "Start 14-Day Free Trial",
        popular: false,
    },
    {
        title: "Growth Suite",
        badge: "Most Popular for Multi-PG Operators",
        desc: "Built for scaling co-living operators who demand complete autopilot billing & WhatsApp CRM.",
        priceMonthly: 2499,
        priceAnnual: 1999,
        limits: { pgs: "Up to 10 Properties", tenants: "300 Active Residents" },
        features: [
            "Up to 10 PG Properties (300 Beds)",
            "Meta Verified WhatsApp Cloud API",
            "Automated PDF Invoices & Receipts via WhatsApp",
            "Auto Rent Escalation & Fine Calculator",
            "Smart Staff Routing & Ticket Escalations",
            "Expense & Grocery Outflow Analytics",
            "Tenant KYCs & Identity Document Vault",
            "Multi-Branch Owner Telemetry Suite",
            "Priority Email & Chat Support"
        ],
        cta: "Upgrade to Growth Suite",
        popular: true,
    },
    {
        title: "Scale Ecosystem",
        badge: "Co-Living Chains & Enterprise",
        desc: "Custom-tuned for institutional co-living brands, PG franchises, and multi-city operations.",
        priceMonthly: 4999,
        priceAnnual: 3999,
        limits: { pgs: "Unlimited Properties", tenants: "Unlimited Residents" },
        features: [
            "Unlimited PG Properties & Residents",
            "Super Admin Role & Access Architecture",
            "Biometric Hardware Sync & Gate Logs",
            "Meal Attendance & Visitor Management",
            "Custom Domain & White-Label Tenant Portal",
            "Dedicated Account Manager & 24/7 Phone SLA",
            "Custom ERP Integrations & API Access",
            "White-Glove Data Migration Assistance"
        ],
        cta: "Speak with Enterprise Sales",
        popular: false,
    },
], []);

// Trusted By Brands
const trustedBrands = [
    { name: "Stanza Living Networks", tag: "4,500+ Beds" },
    { name: "UrbanStay Co-Living", tag: "1,200+ Beds" },
    { name: "Colive Spaces", tag: "3,800+ Beds" },
    { name: "ZoloStays Partners", tag: "6,000+ Beds" },
    { name: "NestHaven PG Hubs", tag: "950+ Beds" },
    { name: "Tribe Co-Living", tag: "2,100+ Beds" }
];

// Key Statistics
const statistics = [
    { value: "₹45 Cr+", label: "Monthly Rent Collected", detail: "Processed automatically via UPI & Cards" },
    { value: "99.4%", label: "On-Time Rent Settlement", detail: "Drastic drop in overdue balances within 30 days" },
    { value: "48,000+", label: "Active PG Residents", detail: "Across 420+ properties nationwide" },
    { value: "15 hrs/wk", label: "Time Saved per Owner", detail: "Eliminates manual payment verification call loops" }
];

// Problems Grid
const problemPoints = [
    {
        title: "Manual UPI Payment Verification",
        problem: "Landlords waste hours matching bank account statements against WhatsApp screenshot receipts sent by tenants.",
        solution: "RentPGMS auto-reconciles UPI payments instantly with unique dynamic QRs tied to every invoice.",
        icon: <QrCode className="h-6 w-6 text-rose-500" />
    },
    {
        title: "Uncontrolled Overdue Balances",
        problem: "Without persistent, polite reminders, tenants forget rent due dates, crippling your monthly cash flow.",
        solution: "Meta-approved WhatsApp Cloud API sends automated pre-due & post-due reminders with instant pay links.",
        icon: <MessageSquare className="h-6 w-6 text-rose-500" />
    },
    {
        title: "Fragmented Spreadsheet Records",
        problem: "Managing multiple PGs across Excel sheets leads to missed security deposits, wrong room counts, and lost documents.",
        solution: "A unified cloud portal maps every single room, bed, tenant KYC, and ledger entry in real-time.",
        icon: <FileText className="h-6 w-6 text-rose-500" />
    },
    {
        title: "Unmanaged Maintenance Chaos",
        problem: "Tenant complaints regarding Wi-Fi, plumbing, or AC get lost in WhatsApp chats, leading to tenant churn.",
        solution: "Structured digital ticketing forwards maintenance tasks directly to property managers with SLA tracking.",
        icon: <Wrench className="h-6 w-6 text-rose-500" />
    }
];

// Core Features Array
const featuresGrid = [
    {
        icon: <Building2 className="h-6 w-6 text-indigo-500" />,
        title: "Granular Room & Bed Topology",
        desc: "Configure 1-seater, 2-seater, or custom sharing configurations down to exact bed numbers with dynamic price matrices."
    },
    {
        icon: <Smartphone className="h-6 w-6 text-emerald-500" />,
        title: "Digital Tenant Onboarding",
        desc: "Send self-registration links to incoming residents. Collect digital signatures, Aadhaar/Passport verification, and police intimation forms."
    },
    {
        icon: <QrCode className="h-6 w-6 text-amber-500" />,
        title: "Dynamic UPI QR Engine",
        desc: "Generate smart UPI QR codes pre-filled with invoice ID and exact due amount for single-tap payment via PhonePe, GPay, or Paytm."
    },
    {
        icon: <Zap className="h-6 w-6 text-sky-500" />,
        title: "WhatsApp Cloud Automation",
        desc: "Dispatch billing notifications, digital receipts, and lease renewal alerts directly inside WhatsApp chats via Meta's official API."
    },
    {
        icon: <BarChart3 className="h-6 w-6 text-indigo-600" />,
        title: "Unified Multi-Property Telemetry",
        desc: "Switch between Bangalore, Hyderabad, or Pune clusters seamlessly. View consolidated occupancy, revenue growth, and yield rates."
    },
    {
        icon: <ShieldCheck className="h-6 w-6 text-teal-500" />,
        title: "Encrypted Document Vault",
        desc: "Store tenant agreements, ID cards, and security deposit ledgers under bank-grade AES-256 encryption with strict role-based access."
    },
    {
        icon: <Wrench className="h-6 w-6 text-purple-500" />,
        title: "Staff & Maintenance Portal",
        desc: "Assign cleaning, plumbing, or electrical tickets to facility staff. Monitor resolution times and resident rating feedback."
    },
    {
        icon: <PieChart className="h-6 w-6 text-rose-500" />,
        title: "Expense & Grocery Outflow Tracking",
        desc: "Log daily caretaker disbursements, utility bills, vendor payouts, and mess kitchen costs to measure actual net profit margins."
    },
    {
        icon: <Layers className="h-6 w-6 text-blue-500" />,
        title: "Hardware & Biometric Integration",
        desc: "Sync biometric door turnstiles and meal attendance logs to track tenant check-ins and optimize food preparation."
    }
];

// Testimonials
const testimonials = [
    {
        quote: "RentPGMS completely changed how we run our 8 PG branches in Bangalore. Automatic WhatsApp receipts and UPI reconciliation saved us over 20 hours every single month.",
        author: "Rajesh Varma",
        role: "Managing Director, Stanza Living Franchise Partner",
        metrics: "8 Properties | 650+ Beds",
        avatar: "RV",
        rating: 5
    },
    {
        quote: "Before RentPGMS, we had ₹3.5 Lakhs in late rent pending every month. The automated WhatsApp payment links reduced our default rate to virtually zero within 45 days.",
        author: "Ananya Reddy",
        role: "Owner, Prime Stay Co-Living Hyderabad",
        metrics: "3 Properties | 240 Beds",
        avatar: "AR",
        rating: 5
    },
    {
        quote: "The Super Admin control and branch switcher are incredible. I can oversee occupancy, expense sheets, and staff tickets across 14 locations from my phone while traveling.",
        author: "Vikramaditya Rao",
        role: "Founder, UrbanStay Hubs Pune",
        metrics: "14 Properties | 1,200 Beds",
        avatar: "VR",
        rating: 5
    }
];

// FAQs
const faqs = [
    {
        q: "How does the dynamic UPI QR collection work?",
        a: "Our system automatically generates a unique UPI QR code for each monthly invoice, embedded with the exact rent balance and invoice reference ID. When a tenant scans and pays via GPay, PhonePe, or Paytm, the payment status automatically syncs to your dashboard in real-time without manual screenshot verification."
    },
    {
        q: "Is the WhatsApp integration official and compliant with Meta guidelines?",
        a: "Yes! RentPGMS uses Meta's official WhatsApp Cloud API through an embedded signup process. Your business WhatsApp number is connected directly to send pre-approved template notifications, digital payment links, and instant PDF receipts."
    },
    {
        q: "Can I manage multiple PG buildings or locations under one account?",
        a: "Absolutely. Our Growth Suite supports up to 10 properties, and our Scale Ecosystem handles unlimited properties. You can toggle between property clusters, compare revenue analytics, and delegate specific staff roles per location."
    },
    {
        q: "How are security deposits and partial payments managed?",
        a: "Each tenant has an individual ledger account. The system tracks security deposit receipts, refund calculations during move-out, and handles partial rent payments seamlessly with automatically adjusted remaining balances."
    },
    {
        q: "Can incoming tenants onboard themselves digitally before move-in?",
        a: "Yes. You can generate custom self-registration links or QR codes for prospective tenants. They fill out their details, select room sharing preferences, and upload Aadhaar or Passport copies, creating a pending record for manager approval."
    },
    {
        q: "What support is available during setup and data migration?",
        a: "We offer white-glove onboarding. Our engineering team helps import your existing Excel spreadsheets, resident lists, and room layouts into RentPGMS so you can go live within 24 hours."
    }
];