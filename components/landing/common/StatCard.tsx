import React from "react";

interface StatCardProps {
  value: string;
  label: string;
  detail: string;
}

export default function StatCard({ value, label, detail }: StatCardProps) {
  return (
    <div className="relative p-6 rounded-2xl border border-slate-800/90 bg-gradient-to-b from-slate-900/80 to-slate-950/80 shadow-lg space-y-2">
      <div className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
        {value}
      </div>
      <div className="text-base font-bold text-white">{label}</div>
      <div className="text-xs text-slate-400 leading-relaxed">{detail}</div>
    </div>
  );
}
