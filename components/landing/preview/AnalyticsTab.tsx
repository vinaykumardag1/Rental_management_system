import React from "react";

export default function AnalyticsTab() {
  return (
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
  );
}
