import React from "react";
import { motion } from "framer-motion";
import { fadeInUp } from "../animations/variants";

export default function HeroContent() {
  return (
    <>
      {/* Eyebrow Badge */}
      <motion.div
        variants={fadeInUp}
        className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold text-emerald-400 backdrop-blur-md"
      >
        <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        <span>The Operating System for Modern PG & Co-Living Networks</span>
      </motion.div>

      {/* Main Benefit Headline */}
      <motion.h1
        variants={fadeInUp}
        className="text-4xl font-black tracking-tight text-white sm:text-5xl md:text-6xl lg:text-6xl leading-[1.1]"
      >
        Run Your Entire Property Portfolio From <br />
        <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
          One High-Precision OS.
        </span>
      </motion.h1>

      {/* Subheadline */}
      <motion.p
        variants={fadeInUp}
        className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed"
      >
        Automate monthly rent collection, generate dynamic UPI payment QRs, dispatch instant
        WhatsApp invoices, and manage room allocations with zero spreadsheet headaches.
      </motion.p>
    </>
  );
}
