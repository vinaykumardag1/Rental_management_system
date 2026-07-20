"use client";

import React, { useState } from "react";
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
  X
} from "lucide-react";

export default function PremiumSaaSLandingPage() {
  const { language, setLanguage, t } = useLanguage();
  const [isAnnual, setIsAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    if (!formData.name || !formData.phone || !formData.email) {
      setFormError("Please fill in all required fields (Name, Phone, and Email).");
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
    } catch (err: any) {
      setFormError(err.message || "Something went wrong. Please try again.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const plans = [

    {
      title: "Starter Pack",
      desc: "Perfect for landlords managing independent buildings or small properties.",
      priceMonthly: 999,
      priceAnnual: 799,
      limits: { pgs: "2 PG Properties", tenants: "50 active residents" },
      features: [
        "Up to 2 PG Properties",
        "Up to 50 active residents",
        "Online Tenant Registration Links",
        "Manual Rent Invoice sheets",
        "UPI Scan & Pay QR generation",
        "Digital onboarding forms",
        "Basic document upload storage"
      ],
      cta: "Start Free Trial",
      popular: false,
    },
    {
      title: "Growth Suite",
      desc: "Built for expanding operators who want complete auto-pilot billing.",
      priceMonthly: 2499,
      priceAnnual: 1999,
      limits: { pgs: "10 PG Properties", tenants: "300 active residents" },
      features: [
        "Up to 10 PG Properties",
        "Up to 300 active residents",
        "Everything in Basic Plan",
        "Automatic monthly rent generation",
        "Complaints ticket tracking & staff routing",
        "Groceries & Expense outflow charts",
        "WhatsApp Cloud API & Meta Signup",
        "Automated WhatsApp Payment Links",
        "Instant Digital PDF Receipts to WhatsApp",
        "Template Preview & Audit Logs"
      ],
      cta: "Upgrade to Growth",
      popular: true,
    },
    {
      title: "Scale Ecosystem",
      desc: "Custom-tuned for institutional co-living properties and large franchises.",
      priceMonthly: 4999,
      priceAnnual: 3999,
      limits: { pgs: "Unlimited Properties", tenants: "Unlimited residents" },
      features: [
        "Unlimited PG Properties",
        "Unlimited residents & staff accounts",
        "Everything in Premium Plan",
        "Visitor logs & meal attendance tracking",
        "Custom domain branding",
        "Priority 24/7 technical support",
        "White-labeled tenant portal",
        "Biometric data log synchronization",
        "API access & custom financial export logs",
        "Dedicated platform account manager"
      ],
      cta: "Talk to Sales",
      popular: false,
    },
  ];

  const faqs = [
    {
      q: "How does the dynamic UPI QR collection work?",
      a: "The system auto-generates a unique UPI QR code for each tenant invoice, embedded with the exact rent amount and transaction tracking ID. When a resident pays using GPay, PhonePe, or Paytm, the payment status automatically syncs on your dashboard without manual verification.",
    },
    {
      q: "How does the WhatsApp Cloud API integration process bills?",
      a: "Through our Meta Embedded Signup, you link your business account directly. The system triggers automated alerts on bill generation, coordinates digital payment shortcuts, and pushes clean automated PDF ledger receipts straight to their chat thread instantly upon payment clearance.",
    },
    {
      q: "Can I coordinate multiple locations simultaneously?",
      a: "Yes. Premium and scale accounts support centralized configuration tracking across distinct properties, sorting metrics cleanly by city or regional hubs via our smart property switcher.",
    },
    {
      q: "Is tenant onboarding documentation securely stored?",
      a: "Absolutely. All tenant verification modules, background review parameters, and digital identity uploads are stored in an encrypted posture, allowing access levels to be locked cleanly by designated roles.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#fcfcfd] dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-100 antialiased transition-colors duration-200">

      {/* Dynamic Header Component */}
      <header className="sticky top-0 z-50 border-b border-slate-100 dark:border-slate-800/80 bg-[#fcfcfd]/80 dark:bg-[#0b0f19]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Logo size="md" />

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <a href="#super-admin" className="hover:text-slate-950 dark:hover:text-white transition">Super Admin</a>
            <a href="#owner-dashboard" className="hover:text-slate-950 dark:hover:text-white transition">Owner Suite</a>
            <a href="#whatsapp-features" className="hover:text-slate-950 dark:hover:text-white transition">Automation</a>
            <a href="#all-features" className="hover:text-slate-950 dark:hover:text-white transition">Features</a>
            <a href="#pricing" className="hover:text-slate-950 dark:hover:text-white transition">Pricing</a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <select
              aria-label={t.language}
              value={language}
              onChange={(event) => setLanguage(event.target.value as typeof language)}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm"
            >
              {LANGUAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition px-3 py-2">
              <a href="/login">{t.signIn}</a>
            </button>
            <button className="rounded-xl bg-slate-950 dark:bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:hover:bg-indigo-500 transition shadow-sm">
              {t.getStarted}
            </button>
          </div>

          {/* Mobile Menu Button Trigger */}
          <button className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white focus:outline-none" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation Dropdown Tray */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-100 dark:border-slate-800 bg-[#fcfcfd] dark:bg-[#0b0f19] px-6 py-4 space-y-4 shadow-inner">
            <nav className="flex flex-col gap-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
              <a href="#super-admin" onClick={() => setMobileMenuOpen(false)} className="py-2 hover:text-slate-950 dark:hover:text-white">Super Admin</a>
              <a href="#owner-dashboard" onClick={() => setMobileMenuOpen(false)} className="py-2 hover:text-slate-950 dark:hover:text-white">Owner Suite</a>
              <a href="#whatsapp-features" onClick={() => setMobileMenuOpen(false)} className="py-2 hover:text-slate-950 dark:hover:text-white">Automation</a>
              <a href="#all-features" onClick={() => setMobileMenuOpen(false)} className="py-2 hover:text-slate-950 dark:hover:text-white">Features</a>
              <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="py-2 hover:text-slate-950 dark:hover:text-white">Pricing</a>
            </nav>
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-3">
              <select
                aria-label={t.language}
                value={language}
                onChange={(event) => setLanguage(event.target.value as typeof language)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                {LANGUAGE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <Link href="/login" className="block w-full text-center py-2.5 text-sm font-semibold text-slate-600 border border-slate-200 rounded-xl bg-white">{t.signIn}</Link>

              <button className="w-full text-center py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl shadow-md">{t.getStarted}</button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Presentation Layout */}
      <section className="relative pt-12 pb-20 lg:pt-24 lg:pb-32 overflow-hidden px-6">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1 text-xs font-extrabold text-emerald-800 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" /> {t.heroEyebrow}
            </div>
            <h1 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl md:text-6xl leading-[1.1]">
              {t.heroTitleLine1} <br />{t.heroTitleLine2} <br />
              <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-500 bg-clip-text text-transparent">
                {t.heroTitleLine3}
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              {t.heroDescription}
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-4">
              <button className="rounded-xl bg-emerald-600 px-6 py-4 text-base font-bold text-white shadow-xl shadow-emerald-600/25 hover:bg-emerald-500 transition-all flex items-center justify-center gap-2">
                {t.registerProperties}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button className="rounded-xl border border-slate-200 bg-white px-6 py-4 text-base font-semibold text-slate-700 hover:bg-slate-50 transition-all">
                {t.consoleLogin}
              </button>
            </div>
          </div>

          {/* Asymmetric System Mockup Presentation */}
          <div className="lg:col-span-5 relative mt-8 lg:mt-0 w-full max-w-md mx-auto lg:max-w-none">
            <div className="absolute -inset-4 rounded-3xl bg-emerald-100/60 blur-xl -z-10 transform rotate-3" />
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-5 sm:p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">All Locations (Unified View)</span>
                </div>
                <span className="bg-emerald-50 text-emerald-700 text-xs px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> 94% Occupied
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Rent Ratio</p>
                  <p className="text-lg font-black text-slate-900 mt-1">98.2%</p>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Outstanding</p>
                  <p className="text-lg font-black text-rose-600 mt-1">₹42,500</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Portfolio Pipeline</p>
                <div className="flex justify-between items-center p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold text-slate-700">Bangalore Hub A</span>
                  </div>
                  <span className="text-xs text-slate-400 font-semibold">120 Beds</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-indigo-500" />
                    <span className="text-xs font-bold text-slate-700">Hyderabad Luxury PG</span>
                  </div>
                  <span className="text-xs text-slate-400 font-semibold">85 Beds</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillar: Super Admin Suite */}
      <section id="super-admin" className="mx-auto max-w-7xl px-6 py-16 border-t border-slate-100">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block">Core Level 01</span>
            <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Super Admin Control Architecture
            </h2>
            <p className="text-slate-600 leading-relaxed max-w-lg">
              Govern ecosystem operations smoothly. Set configuration metrics, track software health indexes, and modify registered operator boundaries globally.
            </p>
            <div className="pt-4 space-y-3">
              {[
                "Tenant & PG Subscription provisioning with strict maxPGs and maxTenants capacity bounds.",
                "Multi-location setup models linking cross-region properties to explicit owner IDs.",
                "Platform telemetry panels analyzing global revenue channels and subscription indices.",
                "Comprehensive Property Directories allowing rapid access to suspend or edit provider settings."
              ].map((text, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <CheckCircle2 className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                  <span className="text-sm font-medium text-slate-700">{text}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-slate-900 rounded-3xl p-8 text-white space-y-6 shadow-xl">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <LayoutDashboard className="h-5 w-5 text-indigo-400" />
              <h3 className="text-md font-bold">System Provisioning Panel</h3>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-800">
                <div className="flex justify-between text-xs font-bold text-slate-400">
                  <span>Starter Pack Tier Profile</span>
                  <span className="text-indigo-400">Capacity Rule Active</span>
                </div>
                <div className="mt-2 flex gap-4 text-sm font-semibold">
                  <div>Max Properties: <span className="text-white font-bold">2</span></div>
                  <div>Max Residents: <span className="text-white font-bold">50</span></div>
                </div>
              </div>
              <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-800">
                <div className="flex justify-between text-xs font-bold text-slate-400">
                  <span>Growth Suite Tier Profile</span>
                  <span className="text-indigo-400">Capacity Rule Active</span>
                </div>
                <div className="mt-2 flex gap-4 text-sm font-semibold">
                  <div>Max Properties: <span className="text-white font-bold">10</span></div>
                  <div>Max Residents: <span className="text-white font-bold">300</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillar: Multi-Property Owner Dashboard */}
      <section id="owner-dashboard" className="bg-slate-50 border-y border-slate-100 py-16 px-6">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="lg:order-2 space-y-4">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block">Core Level 02</span>
            <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Multi-Property Owner Dashboard Suite
            </h2>
            <p className="text-slate-600 leading-relaxed max-w-lg">
              Gain granular control over distributed portfolios. Access unified indicators, automated health tracking vectors, and quick property selection layouts.
            </p>
            <div className="pt-4 space-y-3">
              {[
                "Consolidated analytics displaying Total Occupancy, Rent Collection Ratios, and Estimated Profits.",
                "Automated Engine alerts flagging underperforming real estate vectors or critical invoice deficits.",
                "Location-Grouped Sidebar Switcher sorting property entries dynamically by city sectors.",
                "Month-on-Month analytical framework comparing revenue flow patterns directly with raw expense sheets."
              ].map((text, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <CheckCircle2 className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                  <span className="text-sm font-medium text-slate-700">{text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:order-1 bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-md">
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
              <span className="text-xs font-bold text-slate-600">Select Portfolio Scope:</span>
              <select className="text-xs font-bold bg-white border border-slate-200 rounded-lg p-1.5 focus:outline-none">
                <option>All Properties (Consolidated)</option>
                <option>Bangalore Cluster Locations</option>
                <option>Hyderabad Cluster Locations</option>
                <option>Pune Cluster Locations</option>
              </select>
            </div>
            <div className="space-y-3">
              <div className="p-3.5 border border-amber-100 bg-amber-50/50 rounded-xl flex gap-3 items-start">
                <Clock className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-amber-900 uppercase">Smart Insights Alert</h4>
                  <p className="text-xs text-amber-700 font-medium mt-0.5">Occupancy down 8% in Bangalore Hub B properties this month.</p>
                </div>
              </div>
              <div className="p-3.5 border border-slate-100 bg-slate-50 rounded-xl flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700">Estimated Portfolio Profit</span>
                <span className="text-sm font-black text-slate-900">₹8,45,200</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillar: WhatsApp Automation */}
      <section id="whatsapp-features" className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block">Core Level 03</span>
            <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              WhatsApp Cloud API & Invoicing Suite
            </h2>
            <p className="text-slate-600 leading-relaxed max-w-lg">
              Connect workflows cleanly through automated client outreach tools. Sync invoicing modules directly with global notification structures.
            </p>
            <div className="pt-4 space-y-3">
              {[
                "Meta Embedded Signup framework connecting business profiles immediately within the application.",
                "Automated notification processing dispatching precise payment shortcuts on balance changes.",
                "Dynamic PDF receipt transmission pushed seamlessly via WhatsApp chats upon balance validation.",
                "Template pre-visualization models linked to explicit transmission validation log tracking."
              ].map((text, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <CheckCircle2 className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                  <span className="text-sm font-medium text-slate-700">{text}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="border border-slate-200 bg-white rounded-3xl p-6 space-y-4 shadow-sm relative">
            <div className="absolute top-4 right-4 bg-indigo-50 text-indigo-700 font-bold text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full">
              Meta Verified Engine
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Notification Stream</p>
            <div className="space-y-3">
              <div className="p-4 bg-slate-950 text-slate-200 rounded-2xl max-w-[85%] space-y-2 text-xs">
                <p className="font-bold text-indigo-400"> StayHub Automated Billing</p>
                <p>Hello Tenant, your automated monthly ledger statement for July has been balance-verified.</p>
                <p className="text-indigo-300 underline font-semibold">Secure Payment Link: web.pay/invoice-702</p>
              </div>
              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Rent Receipt generated as custom PDF & pushed to WhatsApp chat stack.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* All System Features Matrix Layout */}
      <section id="all-features" className="mx-auto max-w-7xl px-6 py-16 sm:py-24 border-t border-slate-100">
        <div className="mx-auto max-w-2xl text-center space-y-4">
          <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Engineered to Scale Operations
          </h2>
          <p className="text-slate-600 max-w-md mx-auto text-sm sm:text-base">
            Eliminate traditional file records, fragmented chats, and untracked deposit flows across properties.
          </p>
        </div>

        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-3">
            {[
              { icon: <Building2 className="text-indigo-600" />, title: "Granular Property Architecture", desc: "Configure structural properties cleanly across levels down to custom bed spaces. Set multi-sharing profiles dynamically with dedicated pricing variables." },
              { icon: <Users className="text-emerald-600" />, title: "Frictionless Tenant Onboarding", desc: "Distribute secure submission pathways. Occupants upload background identification details, handling onboarding flows easily before key pickup." },
              { icon: <QrCode className="text-amber-600" />, title: "Dynamic UPI Settlement Engine", desc: "Build automated QR structures carrying exact document balances and payment codes, updating payment ledgers directly on receipt confirmation." },
              { icon: <FileText className="text-sky-600" />, title: "Comprehensive Utility Ledgering", desc: "Process variable resource charges dynamically. Embed resource readings, electricity units, and custom food plans into basic invoices." },
              { icon: <ShieldCheck className="text-rose-600" />, title: "Robust Document Vaults", desc: "Isolate identification uploads safely under granular permission paradigms, ensuring secure record verification pipelines." },
              { icon: <Wrench className="text-purple-600" />, title: "Staff Delegation & RBAC", desc: "Enforce strict data perimeters. Restrict manager visibility fields strictly to assigned property sectors while logging operational performance." },
              { icon: <GitFork className="text-blue-600" />, title: "Bulk Import Infrastructure", desc: "Process massive inventory profiles smoothly. Import structural floor layouts, room variables, and occupant sheets using basic standard data streams." },
              { icon: <Smartphone className="text-orange-600" />, title: "Self-Service Portal Channels", desc: "Provide dedicated spaces for occupants to manage active statements, process balance payments, and check transactional history records." },
              { icon: <Layers className="text-teal-600" />, title: "Biometric Integration Hooks", desc: "Synchronize hardware logs with dashboard parameters to monitor facility entry behaviors and real-time meal attendance metrics." }
            ].map((item, index) => (
              <div key={index} className="flex flex-col rounded-2xl border border-slate-200/60 bg-white p-6 sm:p-8 transition-all hover:-translate-y-1 hover:shadow-md">
                <dt className="flex items-center gap-x-3 text-base font-bold text-slate-950">
                  <div className="rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm shrink-0">
                    {item.icon}
                  </div>
                  {item.title}
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-sm leading-relaxed text-slate-600">
                  <p className="flex-auto">{item.desc}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Pricing Configuration Layout */}
      <section id="pricing" className="bg-slate-950 text-white py-20 sm:py-28 rounded-[2rem] sm:rounded-[3rem] mx-4 my-8 px-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center space-y-4">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
              Predictable Framework Pricing
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              Select an account setup scale tailored to your portfolio. Every tier includes a 30-day testing window.
            </p>
          </div>

          <div className="mt-10 flex justify-center items-center gap-4">
            <span className={`text-sm font-semibold ${!isAnnual ? 'text-white' : 'text-slate-500'}`}>Monthly billing</span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-indigo-600 transition-colors ease-in-out focus:outline-none"
            >
              <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ease-in-out ${isAnnual ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-semibold ${isAnnual ? 'text-white' : 'text-slate-500'}`}>Yearly billing</span>
              <span className="rounded-md bg-indigo-500/20 border border-indigo-500/30 px-2 py-0.5 text-xs font-bold text-indigo-300">Save ~20%</span>
            </div>
          </div>

          <div className="mx-auto mt-16 grid max-w-md grid-cols-1 gap-y-8 lg:mx-0 lg:max-w-none lg:grid-cols-3 lg:gap-x-8 items-stretch">
            {plans.map((plan, index) => {
              const currentPrice = isAnnual ? plan.priceAnnual : plan.priceMonthly;
              return (
                <div
                  key={index}
                  className={`relative flex flex-col justify-between rounded-2xl bg-slate-900 border p-6 sm:p-8 transition-all ${plan.popular
                    ? 'border-indigo-500 shadow-2xl lg:scale-105 bg-slate-900/90'
                    : 'border-slate-800 shadow-sm'
                    }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-6 rounded-full bg-indigo-600 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                      Recommended Scaler
                    </div>
                  )}
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-lg font-bold text-white">{plan.title}</h3>
                      <p className="text-xs text-slate-400 mt-2 leading-relaxed">{plan.desc}</p>
                    </div>

                    <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-800/60 text-xs font-semibold text-slate-300 space-y-1">
                      <div>🏢 Max Properties: <span className="text-white font-bold">{plan.limits.pgs}</span></div>
                      <div>👥 Max Residents: <span className="text-white font-bold">{plan.limits.tenants}</span></div>
                    </div>

                    <div className="flex items-baseline gap-x-1 border-t border-slate-800/60 pt-4">
                      <span className="text-4xl font-black tracking-tight text-white">
                        ₹{currentPrice.toLocaleString("en-IN")}
                      </span>
                      <span className="text-xs font-medium text-slate-400">/month</span>
                    </div>

                    <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300 border-t border-slate-800/60 pt-4">
                      {plan.features.map((feature, fIndex) => (
                        <li key={fIndex} className="flex gap-2.5 items-start">
                          <Check className="h-4 w-4 shrink-0 text-indigo-400 mt-0.5" />
                          <span className="font-medium text-slate-300">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handleSelectPlan(plan.title)}
                    className={`mt-8 block w-full rounded-xl py-3 text-center text-sm font-bold transition-all ${plan.popular
                      ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20'
                      : 'bg-slate-800 text-white hover:bg-slate-700'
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

      {/* Contact & Demo Lead Form Section */}
      <section id="contact-section" className="mx-auto max-w-5xl px-6 py-16 sm:py-24">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Instant Call Request & Demo Setup
            </div>
            <h2 className="text-3xl font-black text-white sm:text-4xl tracking-tight">
              Request a Callback or Free Demo
            </h2>
            <p className="text-sm text-slate-400">
              Leave your details below. Our sales & setup executive will review your request and call you back directly.
            </p>
          </div>

          {formSubmitted ? (
            <div className="bg-emerald-950/60 border border-emerald-500/30 rounded-2xl p-8 text-center space-y-4 max-w-xl mx-auto">
              <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-white">Thank You, {formData.name}!</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Your request for <strong className="text-emerald-400">{formData.planInterest}</strong> has been successfully submitted. Our team has received your information and an admin will call you shortly on <strong className="text-white">{formData.phone}</strong>.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => {
                    setFormSubmitted(false);
                    setFormData({ name: "", phone: "", email: "", propertyName: "", city: "", planInterest: "Growth Suite", message: "" });
                  }}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-colors"
                >
                  Submit Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-6 max-w-3xl mx-auto">
              {formError && (
                <div className="p-4 bg-red-950/80 border border-red-500/40 rounded-xl text-red-200 text-xs font-medium">
                  ⚠️ {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. ramesh@gmail.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                    Interested Plan
                  </label>
                  <select
                    value={formData.planInterest}
                    onChange={(e) => setFormData({ ...formData, planInterest: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                  >
                    <option value="Starter Pack">Starter Pack (Up to 2 PGs)</option>
                    <option value="Growth Suite">Growth Suite (Up to 10 PGs)</option>
                    <option value="Scale Ecosystem">Scale Ecosystem (Unlimited PGs)</option>
                    <option value="Custom Enterprise">Custom Enterprise / Franchises</option>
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
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                    City / Location (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bangalore, Hyderabad, Chennai"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                  Additional Notes or Questions
                </label>
                <textarea
                  rows={3}
                  placeholder="Tell us how many beds/rooms you manage or specific features you need..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                />
              </div>

              <div className="text-center pt-2">
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 mx-auto disabled:opacity-50"
                >
                  {formSubmitting ? (
                    "Sending Request..."
                  ) : (
                    <>
                      Submit Request & Call Client <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* FAQ Accordion Component */}

      <section className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
        <h2 className="text-3xl font-black tracking-tight text-slate-950 text-center mb-2">
          Frequently Answered Queries
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 text-center mb-12 max-w-sm mx-auto">
          Review core details about operational integrations and system performance metrics.
        </p>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div key={index} className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="flex w-full items-center justify-between p-5 text-left font-bold text-slate-900 hover:bg-slate-50/40 transition-colors"
              >
                <span className="text-sm sm:text-base pr-4">{faq.q}</span>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 shrink-0 ${openFaq === index ? 'rotate-180' : ''}`} />
              </button>
              <div className={`transition-all duration-200 ease-in-out ${openFaq === index ? 'border-t border-slate-100 max-h-48 p-5 overflow-y-auto' : 'max-h-0 opacity-0'}`}>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-600">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Global Action Conversion Area */}
      <section className="mx-auto max-w-7xl px-4 pb-20">
        <div className="bg-slate-950 rounded-[2rem] p-8 md:p-16 text-center space-y-6 relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-2xl pointer-events-none" />
          <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl max-w-xl mx-auto">
            Ready to bring complete organization to your properties?
          </h2>
          <p className="mx-auto max-w-md text-xs sm:text-sm text-slate-400 leading-relaxed">
            Initialize your profile configuration dashboard under 10 minutes. Import existing occupant listings effortlessly using basic document arrays.
          </p>
          <div className="pt-2">
            <button className="rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-950 hover:bg-slate-50 shadow-md transition-all">
              Initialize Your Management Portal
            </button>
          </div>
        </div>
      </section>

      {/* Clean Compact Footer Component */}
      <footer className="border-t border-slate-100 bg-white py-8 text-xs text-slate-500 px-6">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <Logo size="sm" />
            <span>© {new Date().getFullYear()} RentPGMS. All rights reserved.</span>
          </div>
          <div className="font-bold tracking-wide uppercase text-[10px] text-slate-400">Enterprise PG & Co-Living Suite</div>
        </div>
      </footer>
    </div>
  );
}