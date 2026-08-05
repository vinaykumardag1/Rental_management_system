"use client";

import React from "react";
import Link from "next/link";
import { PRIVACY_AND_DATA_POLICY } from "@/lib/termsData";
import Logo from "@/components/Logo";
import {
  ShieldCheck,
  Lock,
  Smartphone,
  Ban,
  Database,
  ArrowLeft,
  CheckCircle2,
  FileCheck,
} from "lucide-react";

export default function PrivacyPage() {
  const doc = PRIVACY_AND_DATA_POLICY;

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
          <Link
            href="/terms?type=tenant"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/60 hover:bg-slate-800 text-xs font-medium text-slate-300 hover:text-white transition"
          >
            <FileCheck className="h-3.5 w-3.5" />
            <span>Tenant Terms</span>
          </Link>
          <Link
            href="/terms?type=owner"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/60 hover:bg-slate-800 text-xs font-medium text-slate-300 hover:text-white transition"
          >
            <FileCheck className="h-3.5 w-3.5" />
            <span>Owner Terms</span>
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-6 sm:p-10 mb-8 shadow-2xl">
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-4">
              <ShieldCheck className="h-3.5 w-3.5" /> Data Security & Protection Guarantee
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
              RentPGMS Privacy Policy
            </h1>
            <p className="text-sm sm:text-base text-slate-400 max-w-3xl leading-relaxed">
              We respect resident and property owner data. Learn how identity records are sanitized, encrypted, and processed strictly to deliver the best mobile experience—with an absolute binding zero-sale standard.
            </p>
          </div>
        </div>

        {/* 3 Core Pillars Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="rounded-xl border border-rose-500/30 bg-rose-950/10 p-5">
            <div className="h-10 w-10 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-3">
              <Ban className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white mb-1">Zero Data Sale Guarantee</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              We NEVER sell, rent, or monetize resident or owner data to third-party ad networks, telemetry brokers, or telemarketers.
            </p>
          </div>

          <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/10 p-5">
            <div className="h-10 w-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-3">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white mb-1">Identity Sanitization & Vault</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Aadhaar and PAN details are automatically masked and encrypted using AES-256 military-grade standards inside our Tenant Identity Vault.
            </p>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/10 p-5">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
              <Smartphone className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white mb-1">Best Mobile Experience</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Data is used exclusively for instant mobile check-ins, auto-generating dynamic UPI payment receipts, and dispatching WhatsApp alerts.
            </p>
          </div>
        </div>

        {/* Highlights List */}
        <div className="mb-10 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <Database className="h-4 w-4 text-cyan-400" /> Executive Privacy Commitments
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {doc.highlights.map((highlight, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{highlight}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Policy Sections */}
        <div className="space-y-8">
          {doc.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 hover:border-slate-700 transition"
            >
              <h2 className="text-lg font-bold text-white mb-1">{section.title}</h2>
              <p className="text-xs text-cyan-400 font-medium mb-4">{section.summary}</p>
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
          ))}
        </div>
      </main>
    </div>
  );
}
