import React from "react";
import { motion } from "framer-motion";
import { QrCode, Smartphone, TrendingUp } from "lucide-react";
import { scaleIn } from "../animations/variants";

export default function HeroDashboard() {
  return (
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
            <span className="ml-2 text-xs font-mono text-slate-400">
              RentPGMS // Operational Live Telemetry
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">
            <TrendingUp className="h-3.5 w-3.5" /> 98.4% Rent Settled
          </span>
        </div>

        {/* Stat Counters Row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Total Monthly Rent
            </p>
            <p className="text-xl font-black text-white mt-1">₹14,85,000</p>
            <p className="text-[10px] text-emerald-400 font-semibold mt-0.5">↑ 12% vs last month</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Overdue Dues
            </p>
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
          <p className="text-[11px] text-slate-400">
            Embedded with exact amount ₹11,000 + maintenance fee.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
