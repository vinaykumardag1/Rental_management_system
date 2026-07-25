import React from "react";
import { Sparkles, ChevronRight } from "lucide-react";

export default function AnnouncementBanner() {
  return (
    <div className="relative z-50 bg-gradient-to-r from-indigo-900/90 via-slate-900 to-emerald-950/90 border-b border-slate-800/80 text-xs py-2 px-4 text-center text-slate-300 font-medium">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30 text-[11px]">
          <Sparkles className="w-3 h-3 text-amber-400" /> New V2.4 Release
        </span>
        <span>Meta WhatsApp Cloud API 2.0 & Dynamic UPI QR Auto-Reconciliation is live!</span>
        <a
          href="#contact-section"
          className="text-white underline font-semibold hover:text-emerald-400 transition ml-1 inline-flex items-center gap-0.5"
        >
          Book Demo <ChevronRight className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
