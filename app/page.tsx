"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage, LANGUAGE_OPTIONS } from "@/components/LanguageProvider";
import Logo from "@/components/Logo";
import Link from "next/link";
import {
  Building2,
  Users,
  QrCode,
  FileText,
  ShieldCheck,
  Wrench,
  Check,
  ChevronDown,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
  LayoutDashboard,
  Smartphone,
  Layers,
  MapPin,
  GitFork,
  CheckCircle2,
  Menu,
  X,
  MessageSquare,
  Zap,
  BarChart3,
  PieChart,
  Bell,
  Lock,
  RefreshCw,
  Sliders,
  Star,
  HelpCircle,
  Send,
  DollarSign,
  AlertCircle,
  Calendar,
  ChevronRight,
  Shield,
  Award,
  TrendingDown,
  CheckCircle,
  Building,
  UserCheck
} from "lucide-react";

// ==========================================
// ANIMATION VARIANTS & UTILITIES
// ==========================================

const fadeInUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1
    }
  }
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const }
  }
};

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function PremiumSaaSLandingPage() {
  const { language, setLanguage, t } = useLanguage();
  const [isAnnual, setIsAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"ledger" | "whatsapp" | "rooms" | "analytics">("ledger");
  const [activePropertyFilter, setActivePropertyFilter] = useState("Bangalore Hub A");

  // Lead capture form state
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    propertyName: "",
    city: "",
    planInterest: "Growth Suite",
    message: "",
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSelectPlan = (planTitle: string) => {
    setFormData((prev) => ({ ...prev, planInterest: planTitle }));
    const contactElem = document.getElementById("contact-section");
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!formData.name.trim() || !formData.phone.trim() || !formData.email.trim()) {
      setFormError("Please complete all required fields (Full Name, Phone Number, and Email).");
      return;
    }
    setFormSubmitting(true);
    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit request.");
      }
      setFormSubmitted(true);
    } catch (err: unknown) {
      setFormError((err as Error).message || "Something went wrong. Please try again.");
    } finally {
      setFormSubmitting(false);
    }
  };

  // Pricing Data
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

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 font-sans selection:bg-indigo-500 selection:text-white antialiased">
      
      {/* Background Subtle Gradient Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-[128px]" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-emerald-600/15 rounded-full blur-[128px]" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-cyan-600/15 rounded-full blur-[128px]" />
      </div>

      {/* TOP ANNOUNCEMENT BANNER */}
      <div className="relative z-50 bg-gradient-to-r from-indigo-900/90 via-slate-900 to-emerald-950/90 border-b border-slate-800/80 text-xs py-2 px-4 text-center text-slate-300 font-medium">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30 text-[11px]">
            <Sparkles className="w-3 h-3 text-amber-400" /> New V2.4 Release
          </span>
          <span>Meta WhatsApp Cloud API 2.0 & Dynamic UPI QR Auto-Reconciliation is live!</span>
          <a href="#contact-section" className="text-white underline font-semibold hover:text-emerald-400 transition ml-1 inline-flex items-center gap-0.5">
            Book Demo <ChevronRight className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#090d16]/80 backdrop-blur-xl transition-all">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Logo size="md" light />

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold text-slate-300">
            <a href="#overview" className="hover:text-white transition-colors">Overview</a>
            <a href="#problems" className="hover:text-white transition-colors">Why RentPGMS</a>
            <a href="#preview" className="hover:text-white transition-colors">Dashboard</a>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#whatsapp" className="hover:text-white transition-colors">WhatsApp Automation</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </nav>

          {/* Right Action Menu */}
          <div className="hidden md:flex items-center gap-4">
            <select
              aria-label={t.language}
              value={language}
              onChange={(e) => setLanguage(e.target.value as typeof language)}
              className="rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-slate-300 shadow-sm hover:border-slate-700 transition focus:outline-none"
            >
              {LANGUAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value} className="bg-slate-900 text-white">
                  {option.label}
                </option>
              ))}
            </select>
            
            <Link
              href="/login"
              className="text-sm font-semibold text-slate-300 hover:text-white transition px-3 py-2"
            >
              {t.signIn}
            </Link>

            <a
              href="#contact-section"
              className="group relative inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 hover:shadow-emerald-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>{t.getStarted}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-xl border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-900 focus:outline-none"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Nav Dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-slate-800 bg-[#090d16] px-6 py-6 space-y-5 shadow-2xl"
            >
              <nav className="flex flex-col gap-3 text-base font-semibold text-slate-300">
                <a href="#overview" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-white">Overview</a>
                <a href="#problems" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-white">Why RentPGMS</a>
                <a href="#preview" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-white">Dashboard</a>
                <a href="#features" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-white">Features</a>
                <a href="#whatsapp" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-white">WhatsApp Automation</a>
                <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-white">Pricing</a>
                <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-white">FAQ</a>
              </nav>
              <div className="pt-4 border-t border-slate-800 flex flex-col gap-3">
                <select
                  aria-label={t.language}
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as typeof language)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-3 text-sm font-semibold text-slate-300"
                >
                  {LANGUAGE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-3 text-sm font-bold text-slate-200 border border-slate-800 rounded-xl bg-slate-900"
                >
                  {t.signIn}
                </Link>
                <a
                  href="#contact-section"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-3 text-sm font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl shadow-lg"
                >
                  {t.getStarted}
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="relative z-10">
        
        {/* HERO SECTION */}
        <section id="overview" className="relative pt-16 pb-20 lg:pt-28 lg:pb-36 overflow-hidden px-6">
          <div className="mx-auto max-w-7xl">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center"
            >
              {/* Left Copy */}
              <div className="lg:col-span-7 space-y-6 text-left">
                
                {/* Eyebrow Badge */}
                <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold text-emerald-400 backdrop-blur-md">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>The Operating System for Modern PG & Co-Living Networks</span>
                </motion.div>

                {/* Main Benefit Headline */}
                <motion.h1 variants={fadeInUp} className="text-4xl font-black tracking-tight text-white sm:text-5xl md:text-6xl lg:text-6xl leading-[1.1]">
                  Run Your Entire Property Portfolio From <br />
                  <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                    One High-Precision OS.
                  </span>
                </motion.h1>

                {/* Subheadline */}
                <motion.p variants={fadeInUp} className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                  Automate monthly rent collection, generate dynamic UPI payment QRs, dispatch instant WhatsApp invoices, and manage room allocations with zero spreadsheet headaches.
                </motion.p>

                {/* CTAs */}
                <motion.div variants={fadeInUp} className="pt-4 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                  <a
                    href="#contact-section"
                    className="group rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 px-7 py-4 text-base font-bold text-white shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3"
                  >
                    <span>Start Free 14-Day Trial</span>
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </a>

                  <a
                    href="#preview"
                    className="rounded-xl border border-slate-800 bg-slate-900/80 px-6 py-4 text-base font-semibold text-slate-300 hover:text-white hover:bg-slate-800 hover:border-slate-700 transition-all flex items-center justify-center gap-2"
                  >
                    <LayoutDashboard className="h-5 w-5 text-indigo-400" />
                    <span>Explore Interactive Demo</span>
                  </a>
                </motion.div>

                {/* Trust Metrics Pill */}
                <motion.div variants={fadeInUp} className="pt-6 border-t border-slate-800/80 flex flex-wrap items-center gap-6 text-xs text-slate-400 font-medium">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>No credit card required</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Setup in 10 minutes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Meta Cloud Verified</span>
                  </div>
                </motion.div>

              </div>

              {/* Right Hero Visual Mockup */}
              <motion.div variants={scaleIn} className="lg:col-span-5 relative mt-6 lg:mt-0">
                <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-emerald-500/30 via-indigo-500/30 to-cyan-500/30 blur-2xl opacity-70 -z-10" />
                
                {/* Mockup Frame */}
                <div className="rounded-2xl border border-slate-800/90 bg-slate-900/95 p-5 shadow-2xl space-y-5 backdrop-blur-xl">
                  
                  {/* Top Bar */}
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-3 w-3 rounded-full bg-rose-500/80" />
                      <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                      <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
                      <span className="ml-2 text-xs font-mono text-slate-400">RentPGMS // Operational Live Telemetry</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">
                      <TrendingUp className="h-3.5 w-3.5" /> 98.4% Rent Settled
                    </span>
                  </div>

                  {/* Stat Counters Row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Monthly Rent</p>
                      <p className="text-xl font-black text-white mt-1">₹14,85,000</p>
                      <p className="text-[10px] text-emerald-400 font-semibold mt-0.5">↑ 12% vs last month</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Overdue Dues</p>
                      <p className="text-xl font-black text-rose-400 mt-1">₹18,500</p>
                      <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Only 2 beds pending</p>
                    </div>
                  </div>

                  {/* Live Feed Item 1 */}
                  <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/90 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2 font-bold text-slate-200">
                        <Smartphone className="h-4 w-4 text-emerald-400" />
                        <span>WhatsApp Payment Received</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">2 mins ago</span>
                    </div>
                    <div className="flex justify-between items-center text-xs bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-300">Room 304 - Rahul Sharma</span>
                      <span className="font-bold text-emerald-400">+₹12,500 (Auto-Cleared)</span>
                    </div>
                  </div>

                  {/* Live Feed Item 2 */}
                  <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/90 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2 font-bold text-slate-200">
                        <QrCode className="h-4 w-4 text-indigo-400" />
                        <span>Dynamic UPI QR Created</span>
                      </div>
                      <span className="text-[10px] text-indigo-300 font-semibold">Invoice #INV-9402</span>
                    </div>
                    <p className="text-[11px] text-slate-400">Embedded with exact amount ₹11,000 + maintenance fee.</p>
                  </div>

                </div>
              </motion.div>

            </motion.div>
          </div>
        </section>

        {/* TRUSTED BY MARQUEE / LOGOS */}
        <section className="border-y border-slate-800/80 bg-slate-950/50 py-10 px-6">
          <div className="mx-auto max-w-7xl">
            <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-400 mb-8">
              Trusted by 450+ High-Growth PG Chains & Co-Living Brands
            </p>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 items-center">
              {trustedBrands.map((brand, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-800/60 bg-slate-900/40 hover:bg-slate-900/80 hover:border-slate-700 transition-all text-center"
                >
                  <span className="text-sm font-bold text-slate-200">{brand.name}</span>
                  <span className="text-[10px] font-semibold text-emerald-400 mt-1">{brand.tag}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* KEY STATISTICS */}
        <section className="py-20 px-6 border-b border-slate-800/80">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {statistics.map((stat, i) => (
                <div
                  key={i}
                  className="relative p-6 rounded-2xl border border-slate-800/90 bg-gradient-to-b from-slate-900/80 to-slate-950/80 shadow-lg space-y-2"
                >
                  <div className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
                    {stat.value}
                  </div>
                  <div className="text-base font-bold text-white">{stat.label}</div>
                  <div className="text-xs text-slate-400 leading-relaxed">{stat.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PROBLEM SECTION */}
        <section id="problems" className="py-24 px-6 relative">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center space-y-4 mb-16">
              <span className="text-xs font-bold text-rose-400 uppercase tracking-widest block">The Hidden Costs of Legacy Management</span>
              <h2 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight">
                Traditional Rent Management is Broken. <br /> Here is Why.
              </h2>
              <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
                Managing multiple properties with manual Excel sheets and unorganized WhatsApp chats creates chaos, financial leaks, and endless headaches.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {problemPoints.map((item, i) => (
                <div
                  key={i}
                  className="p-8 rounded-2xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900/90 transition-all space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
                      {item.icon}
                    </div>
                    <h3 className="text-xl font-bold text-white">{item.title}</h3>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-900/40 text-rose-200">
                      <strong className="text-rose-400 font-bold block mb-0.5">Problem:</strong>
                      {item.problem}
                    </div>
                    <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-900/40 text-emerald-200">
                      <strong className="text-emerald-400 font-bold block mb-0.5">RentPGMS Solution:</strong>
                      {item.solution}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SOLUTION & BENEFITS SECTION */}
        <section className="py-24 px-6 bg-slate-950/60 border-y border-slate-800/80">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              <div className="lg:col-span-6 space-y-6">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block">The Modern Solution</span>
                <h2 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight">
                  Turn Property Chaos Into Smooth Autopilot.
                </h2>
                <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
                  RentPGMS bridges room topology, payment collection, WhatsApp communication, and tenant maintenance into a single seamless workflow.
                </p>

                <div className="space-y-4 pt-2">
                  {[
                    { title: "Zero Manual Reconciliation", desc: "Payments clear automatically via UPI webhooks. No matching screenshots needed." },
                    { title: "3x Faster Rent Recovery", desc: "Automated WhatsApp pre-due reminders ensure rent arrives on the 1st of every month." },
                    { title: "Complete Room & Bed Control", desc: "Track room occupancy, bed availability, and tenant move-outs in real-time." },
                    { title: "100% Tax & Audit Ready", desc: "Download clean ledger exports, expense summaries, and GST receipts in one click." }
                  ].map((benefit, idx) => (
                    <div key={idx} className="flex gap-4 items-start p-4 rounded-xl border border-slate-800/80 bg-slate-900/60">
                      <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0 mt-0.5">
                        <Check className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-white">{benefit.title}</h4>
                        <p className="text-xs text-slate-400 mt-1">{benefit.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Graphic Showcase */}
              <div className="lg:col-span-6 relative">
                <div className="p-6 rounded-3xl border border-slate-800 bg-slate-900/90 shadow-2xl space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Automated Rent Settlement Engine</span>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">Active</span>
                  </div>

                  {/* Timeline Graphic */}
                  <div className="space-y-4">
                    <div className="flex gap-4 items-center p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="h-8 w-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">01</div>
                      <div className="text-xs">
                        <span className="font-bold text-white block">Auto Invoice Generation</span>
                        <span className="text-slate-400">Rent bill generated on 25th of month with dynamic UPI QR code.</span>
                      </div>
                    </div>

                    <div className="flex gap-4 items-center p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="h-8 w-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">02</div>
                      <div className="text-xs">
                        <span className="font-bold text-white block">WhatsApp Automated Dispatch</span>
                        <span className="text-slate-400">Meta API pushes text notification & payment link directly to tenant.</span>
                      </div>
                    </div>

                    <div className="flex gap-4 items-center p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="h-8 w-8 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-xs shrink-0">03</div>
                      <div className="text-xs">
                        <span className="font-bold text-white block">Instant Settlement & Receipt</span>
                        <span className="text-slate-400">Tenant pays via PhonePe/GPay. PDF receipt auto-sent & ledger updated.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* INTERACTIVE DASHBOARD PREVIEW */}
        <section id="preview" className="py-24 px-6">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center space-y-4 mb-12">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block">Interactive Product Tour</span>
              <h2 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight">
                Designed for Speed. Built for Scale.
              </h2>
              <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
                Take a live look at how RentPGMS organizes properties, ledgers, WhatsApp notifications, and analytics.
              </p>

              {/* Tab Selector */}
              <div className="flex flex-wrap justify-center gap-2 pt-4">
                {[
                  { id: "ledger", label: "Rent Ledger & UPI QR", icon: <QrCode className="h-4 w-4" /> },
                  { id: "whatsapp", label: "WhatsApp Automation", icon: <MessageSquare className="h-4 w-4" /> },
                  { id: "rooms", label: "Room & Bed Grid", icon: <Building2 className="h-4 w-4" /> },
                  { id: "analytics", label: "Financial Telemetry", icon: <BarChart3 className="h-4 w-4" /> }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      activeTab === tab.id
                        ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20"
                        : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Tab Viewport */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
              {activeTab === "ledger" && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white">July 2026 Monthly Rent Ledger</h3>
                      <p className="text-xs text-slate-400">Live reconciliation feed for Bangalore Hub A</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                        Paid: ₹4,12,000 / ₹4,25,000
                      </span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="text-slate-400 uppercase font-mono border-b border-slate-800 bg-slate-950/50">
                        <tr>
                          <th className="p-3">Tenant Name</th>
                          <th className="p-3">Room / Bed</th>
                          <th className="p-3">Rent Amount</th>
                          <th className="p-3">UPI Status</th>
                          <th className="p-3">WhatsApp Notification</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-slate-300">
                        <tr>
                          <td className="p-3 font-bold text-white">Rahul Sharma</td>
                          <td className="p-3">Room 304 (Bed A)</td>
                          <td className="p-3 font-semibold">₹12,500</td>
                          <td className="p-3">
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                              <CheckCircle2 className="h-3 w-3" /> Auto-Cleared
                            </span>
                          </td>
                          <td className="p-3 text-slate-400">Receipt Sent #PDF-904</td>
                        </tr>
                        <tr>
                          <td className="p-3 font-bold text-white">Priya Patel</td>
                          <td className="p-3">Room 102 (Bed B)</td>
                          <td className="p-3 font-semibold">₹11,000</td>
                          <td className="p-3">
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                              <CheckCircle2 className="h-3 w-3" /> Auto-Cleared
                            </span>
                          </td>
                          <td className="p-3 text-slate-400">Receipt Sent #PDF-905</td>
                        </tr>
                        <tr>
                          <td className="p-3 font-bold text-white">Karthik Reddy</td>
                          <td className="p-3">Room 205 (Bed A)</td>
                          <td className="p-3 font-semibold">₹13,000</td>
                          <td className="p-3">
                            <span className="inline-flex items-center gap-1 text-amber-400 font-bold bg-amber-500/10 px-2.5 py-0.5 rounded-full">
                              <Clock className="h-3 w-3" /> QR Generated
                            </span>
                          </td>
                          <td className="p-3 text-indigo-400 font-semibold">Reminder Triggered</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "whatsapp" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-white">Official Meta WhatsApp Automation</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Automatically dispatch pre-approved WhatsApp notifications on bill generation, send dynamic pay shortcuts, and deliver PDF receipts instantly upon payment confirmation.
                    </p>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                        <Check className="h-4 w-4" /> 100% Delivery Rate via Meta API
                      </div>
                      <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                        <Check className="h-4 w-4" /> Custom Branding & Logo on PDF Receipts
                      </div>
                      <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                        <Check className="h-4 w-4" /> Zero Manual Typing Required
                      </div>
                    </div>
                  </div>

                  {/* Phone Chat Preview */}
                  <div className="max-w-sm mx-auto bg-slate-950 border border-slate-800 rounded-3xl p-4 space-y-3 shadow-2xl">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                          RP
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">RentPGMS Automated Billing</p>
                          <p className="text-[10px] text-emerald-400">Meta Verified Business</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs space-y-2">
                      <p className="text-slate-200">
                        Hello <strong>Rahul Sharma</strong>, your rent invoice for July 2026 of <strong>₹12,500</strong> has been generated.
                      </p>
                      <p className="text-indigo-400 font-mono text-[11px] underline">
                        pay.rentpgms.com/inv-9042
                      </p>
                      <span className="text-[9px] text-slate-400 block text-right">10:04 AM ✓✓</span>
                    </div>

                    <div className="bg-emerald-950/60 border border-emerald-500/30 rounded-xl p-3 text-xs space-y-1">
                      <p className="text-emerald-300 font-bold">✅ Payment Received & Confirmed!</p>
                      <p className="text-slate-300 text-[11px]">Rent Receipt #PDF-904 attached.</p>
                      <span className="text-[9px] text-slate-400 block text-right">10:06 AM ✓✓</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "rooms" && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <h3 className="text-lg font-bold text-white">Interactive Room & Bed Topology Grid</h3>
                    <span className="text-xs font-semibold text-emerald-400">Total Capacity: 48 Beds</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { room: "Room 101", beds: [ { id: "101-A", status: "occupied", name: "Rahul S." }, { id: "101-B", status: "vacant", name: "Vacant" } ] },
                      { room: "Room 102", beds: [ { id: "102-A", status: "occupied", name: "Priya P." }, { id: "102-B", status: "occupied", name: "Suresh M." } ] },
                      { room: "Room 103", beds: [ { id: "103-A", status: "vacant", name: "Vacant" }, { id: "103-B", status: "vacant", name: "Vacant" } ] },
                      { room: "Room 104", beds: [ { id: "104-A", status: "occupied", name: "Karthik R." }, { id: "104-B", status: "occupied", name: "Amit K." } ] }
                    ].map((roomData, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                        <div className="flex justify-between items-center text-xs font-bold text-slate-200">
                          <span>{roomData.room}</span>
                          <span className="text-[10px] text-slate-400">2-Sharing</span>
                        </div>
                        <div className="space-y-2">
                          {roomData.beds.map((bed) => (
                            <div
                              key={bed.id}
                              className={`p-2 rounded-lg text-xs font-semibold flex justify-between items-center ${
                                bed.status === "occupied"
                                  ? "bg-slate-900 border border-slate-800 text-slate-300"
                                  : "bg-emerald-950/40 border border-emerald-500/30 text-emerald-300"
                              }`}
                            >
                              <span>{bed.id}</span>
                              <span className="text-[10px] font-bold">{bed.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "analytics" && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <h3 className="text-lg font-bold text-white">Financial Telemetry & Revenue Yield</h3>
                    <span className="text-xs font-bold text-indigo-400">Multi-Location Analytics</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                      <p className="text-xs font-bold text-slate-400 uppercase">Gross Revenue</p>
                      <p className="text-2xl font-black text-white">₹48,20,000</p>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-3">
                        <div className="bg-emerald-400 h-full w-[92%]" />
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                      <p className="text-xs font-bold text-slate-400 uppercase">Operating Expenses</p>
                      <p className="text-2xl font-black text-rose-400">₹11,40,000</p>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-3">
                        <div className="bg-rose-400 h-full w-[24%]" />
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                      <p className="text-xs font-bold text-slate-400 uppercase">Net Profit Margin</p>
                      <p className="text-2xl font-black text-emerald-400">76.3%</p>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-3">
                        <div className="bg-indigo-400 h-full w-[76%]" />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>
        </section>

        {/* FEATURES GRID (Bento Layout) */}
        <section id="features" className="py-24 px-6 border-t border-slate-800/80 bg-slate-950/40">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center space-y-4 mb-16">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block">Comprehensive Capability Suite</span>
              <h2 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight">
                Everything You Need to Scale Your PG Empire.
              </h2>
              <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
                Built from the ground up to eliminate administrative drag and maximize yield per square foot.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuresGrid.map((feature, i) => (
                <div
                  key={i}
                  className="group p-8 rounded-2xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900/90 hover:border-slate-700 transition-all space-y-4"
                >
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 w-fit group-hover:scale-110 transition-transform">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-white">{feature.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WHATSAPP AUTOMATION SPOTLIGHT */}
        <section id="whatsapp" className="py-24 px-6 relative overflow-hidden border-t border-slate-800/80">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                  <Zap className="h-3.5 w-3.5" /> Direct WhatsApp Cloud API Integration
                </div>
                <h2 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight">
                  Collect Rent 3x Faster inside WhatsApp.
                </h2>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                  No separate app downloads for tenants. RentPGMS delivers invoices, dynamic payment links, and instant receipts directly into the chat app your tenants use every day.
                </p>

                <div className="space-y-3 pt-2 text-sm text-slate-300">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    <span>Automated pre-due alerts sent 3 days before rent date</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    <span>Single-tap UPI deep links launch GPay, PhonePe, or Paytm</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    <span>Instant automated PDF receipts dispatched upon balance clearance</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    <span>Meta Embedded Signup links your business number in 2 minutes</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 relative">
                <div className="p-8 rounded-3xl border border-slate-800 bg-slate-900/90 shadow-2xl space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">WhatsApp Cloud Live Log</span>
                    <span className="text-[10px] text-slate-400 font-mono">Status: 100% Operational</span>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-white">Rent Invoice Reminder #INV-102</p>
                        <p className="text-slate-400">Recipient: +91 98765 43210 (Rahul S.)</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">Delivered</span>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-white">Payment Receipt #PDF-904</p>
                        <p className="text-slate-400">Auto-generated PDF attached</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">Delivered</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* PRICING SECTION */}
        <section id="pricing" className="py-24 px-6 border-t border-slate-800/80">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center space-y-4 mb-12">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block">Transparent Investment</span>
              <h2 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight">
                Simple, Predictable Framework Pricing.
              </h2>
              <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
                No hidden setup fees or surprise charges. All plans come with a 14-day money-back guarantee.
              </p>

              {/* Billing Cycle Toggle */}
              <div className="flex items-center justify-center gap-4 pt-6">
                <span className={`text-sm font-semibold ${!isAnnual ? "text-white" : "text-slate-400"}`}>Monthly Billing</span>
                <button
                  aria-label="Toggle annual or monthly billing"
                  onClick={() => setIsAnnual(!isAnnual)}
                  className="relative inline-flex h-6 w-12 items-center rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-colors focus:outline-none"
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isAnnual ? "translate-x-7" : "translate-x-1"}`} />
                </button>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-semibold ${isAnnual ? "text-white" : "text-slate-400"}`}>Annual Billing</span>
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
                    Save 20%
                  </span>
                </div>
              </div>
            </div>

            {/* Pricing Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
              {plans.map((plan, i) => {
                const price = isAnnual ? plan.priceAnnual : plan.priceMonthly;
                return (
                  <div
                    key={i}
                    className={`relative flex flex-col justify-between rounded-3xl p-8 transition-all ${
                      plan.popular
                        ? "border-2 border-emerald-500 bg-slate-900/95 shadow-2xl shadow-emerald-500/10 lg:-translate-y-2"
                        : "border border-slate-800 bg-slate-900/60"
                    }`}
                  >
                    {plan.popular && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-1 text-xs font-black uppercase tracking-wider text-white shadow-lg">
                        {plan.badge}
                      </div>
                    )}

                    <div className="space-y-6">
                      <div>
                        <h3 className="text-2xl font-bold text-white">{plan.title}</h3>
                        <p className="text-xs text-slate-400 mt-2 leading-relaxed">{plan.desc}</p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-semibold text-slate-300 space-y-1">
                        <div>🏢 Capacity: <span className="text-white font-bold">{plan.limits.pgs}</span></div>
                        <div>👥 Active Residents: <span className="text-white font-bold">{plan.limits.tenants}</span></div>
                      </div>

                      <div className="flex items-baseline gap-1 border-t border-slate-800 pt-6">
                        <span className="text-4xl font-black text-white">₹{price.toLocaleString("en-IN")}</span>
                        <span className="text-xs text-slate-400 font-semibold">/ month</span>
                      </div>

                      <ul className="space-y-3 text-xs sm:text-sm text-slate-300 border-t border-slate-800 pt-6">
                        {plan.features.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      onClick={() => handleSelectPlan(plan.title)}
                      className={`mt-8 w-full rounded-xl py-3.5 text-center text-sm font-bold transition-all ${
                        plan.popular
                          ? "bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 text-white shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40"
                          : "bg-slate-800 text-white hover:bg-slate-700"
                      }`}
                    >
                      {plan.cta}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS SECTION */}
        <section className="py-24 px-6 border-t border-slate-800/80 bg-slate-950/40">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center space-y-4 mb-16">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block">Customer Success Stories</span>
              <h2 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight">
                Loved by Modern Property Operators.
              </h2>
              <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
                Read how PG owners across Bangalore, Hyderabad, and Pune transformed their daily business operations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((t, i) => (
                <div
                  key={i}
                  className="p-8 rounded-3xl border border-slate-800 bg-slate-900/60 space-y-6 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex gap-1 text-amber-400">
                      {[...Array(t.rating)].map((_, starIdx) => (
                        <Star key={starIdx} className="h-4 w-4 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed italic">"{t.quote}"</p>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-black text-xs shadow-md">
                      {t.avatar}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{t.author}</h4>
                      <p className="text-xs text-slate-400">{t.role}</p>
                      <span className="text-[10px] text-emerald-400 font-semibold block mt-0.5">{t.metrics}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section id="faq" className="py-24 px-6 border-t border-slate-800/80">
          <div className="mx-auto max-w-3xl">
            <div className="text-center space-y-4 mb-16">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block">Got Questions?</span>
              <h2 className="text-3xl font-black text-white sm:text-4xl tracking-tight">
                Frequently Asked Questions
              </h2>
              <p className="text-slate-400 text-sm">
                Everything you need to know about setting up RentPGMS for your PG or co-living network.
              </p>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-800 bg-slate-900/80 overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex justify-between items-center p-6 text-left font-bold text-white hover:text-emerald-400 transition-colors"
                  >
                    <span className="text-base pr-4">{faq.q}</span>
                    <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform duration-200 shrink-0 ${openFaq === i ? "rotate-180 text-emerald-400" : ""}`} />
                  </button>

                  <AnimatePresence>
                    {openFaq === i && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="px-6 pb-6 border-t border-slate-800/60"
                      >
                        <p className="text-sm text-slate-300 leading-relaxed pt-4">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LEAD CAPTURE & CONTACT FORM SECTION */}
        <section id="contact-section" className="py-24 px-6 border-t border-slate-800/80 bg-slate-950">
          <div className="mx-auto max-w-5xl">
            <div className="relative rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 p-8 sm:p-14 shadow-2xl overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="text-center max-w-2xl mx-auto space-y-4 mb-12">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" /> Instant Onboarding & Custom Demo
                </span>
                <h2 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight">
                  Ready to Automate Your PG Business?
                </h2>
                <p className="text-slate-400 text-sm sm:text-base">
                  Fill in your details below. Our property onboarding executive will call you within 15 minutes to guide your setup.
                </p>
              </div>

              {formSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-emerald-950/80 border border-emerald-500/40 rounded-2xl p-8 text-center space-y-4 max-w-xl mx-auto"
                >
                  <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Thank You, {formData.name}!</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Your request for <strong className="text-emerald-400">{formData.planInterest}</strong> has been successfully logged. Our onboarding manager will call you shortly at <strong className="text-white">{formData.phone}</strong>.
                  </p>
                  <button
                    onClick={() => {
                      setFormSubmitted(false);
                      setFormData({ name: "", phone: "", email: "", propertyName: "", city: "", planInterest: "Growth Suite", message: "" });
                    }}
                    className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-colors"
                  >
                    Submit Another Inquiry
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-6 max-w-3xl mx-auto">
                  {formError && (
                    <div className="p-4 bg-rose-950/80 border border-rose-500/40 rounded-xl text-rose-200 text-xs font-medium">
                      ⚠️ {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                        Full Name <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ramesh Kumar"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                        Phone Number <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. +91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                        Email Address <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. ramesh@gmail.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                        Plan Interest
                      </label>
                      <select
                        value={formData.planInterest}
                        onChange={(e) => setFormData({ ...formData, planInterest: e.target.value })}
                        className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
                      >
                        <option value="Starter Pack">Starter Pack (Up to 2 PGs)</option>
                        <option value="Growth Suite">Growth Suite (Up to 10 PGs)</option>
                        <option value="Scale Ecosystem">Scale Ecosystem (Unlimited PGs)</option>
                        <option value="Custom Enterprise">Custom Enterprise / Chains</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                        Property Name (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Sri Lakshmi PG"
                        value={formData.propertyName}
                        onChange={(e) => setFormData({ ...formData, propertyName: e.target.value })}
                        className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                        City / Location (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Bangalore, Hyderabad, Pune"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                      Additional Notes or Questions
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Tell us how many rooms/beds you manage or specific feature requirements..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                    />
                  </div>

                  <div className="text-center pt-4">
                    <button
                      type="submit"
                      disabled={formSubmitting}
                      className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 hover:shadow-emerald-500/30 text-white font-bold text-base rounded-xl shadow-xl transition-all flex items-center justify-center gap-3 mx-auto disabled:opacity-50"
                    >
                      {formSubmitting ? (
                        "Submitting Request..."
                      ) : (
                        <>
                          <span>Submit Request & Get Instant Call</span>
                          <ArrowRight className="w-5 h-5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* FINAL CALL TO ACTION BANNER */}
        <section className="py-20 px-6">
          <div className="mx-auto max-w-7xl">
            <div className="relative rounded-3xl bg-gradient-to-r from-indigo-900 via-slate-900 to-emerald-950 p-10 sm:p-16 text-center space-y-6 border border-slate-800 overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
              
              <h2 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight max-w-2xl mx-auto">
                Ready to Upgrade Your PG Operations Today?
              </h2>

              <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto">
                Join 450+ PG brands and landlords collecting rent on autopilot with RentPGMS.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center items-center">
                <a
                  href="#contact-section"
                  className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm rounded-xl shadow-xl hover:scale-105 transition-all"
                >
                  Start Free 14-Day Trial
                </a>
                <Link
                  href="/login"
                  className="w-full sm:w-auto px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm rounded-xl border border-slate-700 transition-all"
                >
                  Console Login
                </Link>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-12 px-6 text-xs text-slate-400">
        <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          <div className="space-y-4 md:col-span-1">
            <Logo size="md" light />
            <p className="text-slate-400 leading-relaxed text-xs">
              The full-scale CRM & Operating System for modern PG networks, co-living franchises, and independent landlords.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Product Pillars</h4>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#overview" className="hover:text-white transition">Room & Bed Topology</a></li>
              <li><a href="#whatsapp" className="hover:text-white transition">WhatsApp Cloud API</a></li>
              <li><a href="#preview" className="hover:text-white transition">Dynamic UPI Payment QRs</a></li>
              <li><a href="#features" className="hover:text-white transition">Tenant Identity Vault</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Solutions</h4>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#pricing" className="hover:text-white transition">Single Property Landlords</a></li>
              <li><a href="#pricing" className="hover:text-white transition">Multi-Branch PG Chains</a></li>
              <li><a href="#pricing" className="hover:text-white transition">Co-Living Enterprises</a></li>
              <li><a href="#contact-section" className="hover:text-white transition">Custom Hardware Integration</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Compliance & System</h4>
            <ul className="space-y-2 text-slate-400">
              <li className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <Shield className="h-3.5 w-3.5" /> Meta Cloud Verified
              </li>
              <li><span>Bank-Grade AES-256 Encryption</span></li>
              <li><span>99.99% Uptime Guarantee</span></li>
            </ul>
          </div>

        </div>

        <div className="mx-auto max-w-7xl pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
          <span>© {new Date().getFullYear()} RentPGMS Platform. All rights reserved.</span>
          <div className="flex items-center gap-6 text-slate-400">
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
            <a href="#" className="hover:text-white transition">Terms of Service</a>
            <a href="#" className="hover:text-white transition">Security Audit</a>
          </div>
        </div>
      </footer>

    </div>
  );
}