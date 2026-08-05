"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  TENANT_REGISTRY_TERMS,
  OWNER_REGISTRY_TERMS,
  TermsDocument,
} from "@/lib/termsData";
import Logo from "@/components/Logo";
import {
  ShieldCheck,
  Building2,
  UserCheck,
  Search,
  Lock,
  Smartphone,
  CheckCircle2,
  ArrowLeft,
  Printer,
  FileText,
} from "lucide-react";

function TermsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialType = searchParams.get("type") === "owner" ? "owner" : "tenant";

  const [activeTab, setActiveTab] = useState<"tenant" | "owner">(initialType);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const typeParam = searchParams.get("type");
    if (typeParam === "owner" || typeParam === "tenant") {
      setActiveTab(typeParam);
    }
  }, [searchParams]);

  const handleTabChange = (tab: "tenant" | "owner") => {
    setActiveTab(tab);
    router.push(`/terms?type=${tab}`);
  };

  const doc: TermsDocument =
    activeTab === "tenant" ? TENANT_REGISTRY_TERMS : OWNER_REGISTRY_TERMS;

  const filteredSections = doc.sections.filter((section) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      section.title.toLowerCase().includes(query) ||
      section.summary.toLowerCase().includes(query) ||
      section.details.some((d) => d.toLowerCase().includes(query))
    );
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md px-4 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
          <div className="h-4 w-px bg-slate-800 hidden sm:block" />
          <Logo size="sm" light />
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/60 hover:bg-slate-800 text-xs font-medium text-slate-300 hover:text-white transition"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Print Document</span>
          </button>
          <Link
            href="/privacy"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 text-xs font-medium transition"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Privacy Policy</span>
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Banner Section */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-6 sm:p-10 mb-8 shadow-2xl">
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-4">
              <FileText className="h-3.5 w-3.5" /> Legal Governance & Data Policy
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
              RentPGMS Terms & Conditions
            </h1>
            <p className="text-sm sm:text-base text-slate-400 max-w-3xl leading-relaxed">
              Decoupled, transparent legal terms governing Tenant Accommodation and Property Owner operations. Dedicated data structures ensure resident rights never conflict with owner commercial responsibilities.
            </p>
          </div>
        </div>

        {/* Tab Selector & Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8">
          <div className="inline-flex p-1.5 rounded-xl bg-slate-900 border border-slate-800/80 w-full sm:w-auto">
            <button
              onClick={() => handleTabChange("tenant")}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                activeTab === "tenant"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <UserCheck className="h-4 w-4" />
              Tenant Registry Terms
            </button>
            <button
              onClick={() => handleTabChange("owner")}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                activeTab === "owner"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Building2 className="h-4 w-4" />
              Owner Registry Terms
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={`Search ${doc.title}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 transition"
            />
          </div>
        </div>

        {/* Highlights Banner */}
        <div className="mb-8 rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-5">
          <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" /> Key Guarantees & Policy Highlights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {doc.highlights.map((highlight, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{highlight}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Document Header Meta */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-800/80">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-1">{doc.title}</h2>
            <p className="text-xs sm:text-sm text-slate-400">{doc.subtitle}</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-400 bg-slate-900 px-4 py-2 rounded-lg border border-slate-800">
            <span>Version: <strong className="text-white">{doc.version}</strong></span>
            <span className="h-3 w-px bg-slate-700" />
            <span>Last Updated: <strong className="text-white">{doc.lastUpdated}</strong></span>
          </div>
        </div>

        {/* Document Sections */}
        <div className="space-y-8">
          {filteredSections.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/50 rounded-xl border border-slate-800">
              <p className="text-slate-400 text-sm">No sections match your search query &quot;{searchQuery}&quot;.</p>
              <button
                onClick={() => setSearchQuery("")}
                className="mt-3 text-xs text-cyan-400 hover:underline"
              >
                Clear Search Filter
              </button>
            </div>
          ) : (
            filteredSections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="rounded-xl border border-slate-800/90 bg-slate-900/40 p-6 hover:border-slate-700 transition"
              >
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-white mb-1">{section.title}</h3>
                  <p className="text-xs text-cyan-400 font-medium">{section.summary}</p>
                </div>
                <ul className="space-y-3">
                  {section.details.map((detail, dIdx) => (
                    <li
                      key={dIdx}
                      className="text-xs sm:text-sm text-slate-300 leading-relaxed pl-4 border-l-2 border-slate-800 hover:border-cyan-500/50 transition-colors"
                    >
                      {detail}
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>

        {/* Dedicated Mobile & No-Sale Feature Footnote */}
        <div className="mt-12 rounded-2xl border border-emerald-500/30 bg-emerald-950/10 p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6">
          <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <Smartphone className="h-7 w-7" />
          </div>
          <div>
            <h4 className="text-base sm:text-lg font-bold text-white mb-1 flex items-center gap-2">
              <Lock className="h-4 w-4 text-emerald-400" />
              Built for Resident Mobile Privacy & Convenience
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              RentPGMS guarantees that your resident identity documents and personal contacts are never sold to external marketers or credit telemarketers. All data collection serves strictly to optimize your mobile accommodation experience—including auto-generating dynamic UPI receipts, instant WhatsApp notifications, and direct complaint resolution.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function TermsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center text-sm">
        Loading Terms & Conditions...
      </div>
    }>
      <TermsContent />
    </Suspense>
  );
}
