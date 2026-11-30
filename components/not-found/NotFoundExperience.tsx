"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Home,
  LayoutDashboard,
  LogIn,
  BedDouble,
  DoorClosed,
  Undo2,
  ShieldCheck,
} from "lucide-react";
import Logo from "@/components/Logo";
import BackgroundEffects from "@/components/landing/layout/BackgroundEffects";
import { staggerContainer, fadeInUp } from "@/components/landing/animations/variants";
import NotFoundMemes from "./NotFoundMemes";

const QUICK_LINKS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Rooms & Beds", href: "/rooms", icon: BedDouble },
  { label: "Sign In", href: "/login", icon: LogIn },
];

export default function NotFoundExperience() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 font-sans selection:bg-emerald-500 selection:text-white antialiased flex flex-col relative overflow-hidden">
      <BackgroundEffects />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#090d16]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Logo size="md" light />

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white hover:border-slate-700 hover:bg-slate-800 transition group"
          >
            <ArrowLeft className="h-4 w-4 text-emerald-400 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex items-center py-12 lg:py-16 px-6">
        <div className="mx-auto w-full max-w-7xl">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
          >
            {/* Left Copy & Back-to-Home Actions */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <motion.div
                variants={fadeInUp}
                className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-bold text-amber-300 backdrop-blur-md"
              >
                <span className="flex h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                <span>ROOM 404 • BED NOT ALLOCATED</span>
              </motion.div>

              <motion.div variants={fadeInUp} className="space-y-3">
                <div className="flex items-baseline gap-4">
                  <span className="text-6xl sm:text-7xl lg:text-8xl font-black tracking-tighter bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent leading-none">
                    404
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-mono text-slate-300">
                    <DoorClosed className="h-3.5 w-3.5 text-rose-400" />
                    VACANT VOID
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.12]">
                  Looks Like This Room{" "}
                  <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                    Doesn&apos;t Exist.
                  </span>
                </h1>
              </motion.div>

              <motion.p
                variants={fadeInUp}
                className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed"
              >
                We checked every floor, pinged the caretaker on WhatsApp, and
                inspected the room topology —{" "}
                <span className="text-white font-semibold">
                  no tenant, no bed, and no Wi-Fi signal
                </span>{" "}
                was found at this address.
              </motion.p>

              {/* Requested Route Pill */}
              {pathname && (
                <motion.div
                  variants={fadeInUp}
                  className="inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2 text-xs font-mono text-slate-400"
                >
                  <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-bold text-rose-400">
                    404
                  </span>
                  <span className="truncate text-slate-200">{pathname}</span>
                  <span className="hidden sm:inline text-slate-500">→ 0 beds found</span>
                </motion.div>
              )}

              {/* Primary CTA & Go Back */}
              <motion.div
                variants={fadeInUp}
                className="pt-2 flex flex-col sm:flex-row gap-3.5 items-stretch sm:items-center"
              >
                <Link
                  href="/"
                  className="group rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 px-7 py-3.5 text-base font-bold text-white shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2.5"
                >
                  <Home className="h-5 w-5" />
                  <span>Back to Home</span>
                </Link>

                <button
                  type="button"
                  onClick={() => router.back()}
                  className="rounded-xl border border-slate-800 bg-slate-900/80 px-6 py-3.5 text-base font-semibold text-slate-300 hover:text-white hover:bg-slate-800 hover:border-slate-700 transition-all flex items-center justify-center gap-2"
                >
                  <Undo2 className="h-4 w-4 text-indigo-400" />
                  <span>Go Back</span>
                </button>
              </motion.div>

              {/* Quick Valid Destinations */}
              <motion.div variants={fadeInUp} className="pt-3 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Valid PG Checkpoints
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800/90 bg-slate-900/60 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:border-emerald-500/40 hover:bg-slate-800/80 transition"
                      >
                        <Icon className="h-3.5 w-3.5 text-emerald-400" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </motion.div>
            </div>

            {/* Right Interactive Meme Card */}
            <motion.div variants={fadeInUp} className="lg:col-span-6">
              <NotFoundMemes />
            </motion.div>
          </motion.div>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-10 border-t border-slate-800/80 bg-slate-950/60 py-5 px-6 text-xs text-slate-500">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>RentPGMS • Even when you take a wrong turn, your ledger is safe.</span>
          </div>
          <Link href="/" className="font-semibold text-emerald-400 hover:text-emerald-300 transition">
            Return to RentPGMS Home →
          </Link>
        </div>
      </footer>
    </div>
  );
}
