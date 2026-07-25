import React from "react";
import { CheckCircle2, Clock } from "lucide-react";

export default function LedgerTab() {
  return (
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
  );
}
