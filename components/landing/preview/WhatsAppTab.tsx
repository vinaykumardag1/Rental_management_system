import React from "react";
import { Check } from "lucide-react";

export default function WhatsAppTab() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white">Official Meta WhatsApp Automation</h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          Automatically dispatch pre-approved WhatsApp notifications on bill generation, send
          dynamic pay shortcuts, and deliver PDF receipts instantly upon payment confirmation.
        </p>
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold">
            <Check className="h-4 w-4" /> 100% Delivery Rate via Meta API
          </div>
          <div className="flex items-center gap-2 text-emerald-400 font-semibold">
            <Check className="h-4 w-4" /> Custom Branding & Logo on PDF Receipts
          </div>
          <div className="flex items-center gap-2 text-emerald-400 font-semibold">
            <Check className="h-4 w-4" /> Zero Manual Typing Required
          </div>
        </div>
      </div>

      {/* Phone Chat Preview */}
      <div className="max-w-sm mx-auto w-full bg-slate-950 border border-slate-800 rounded-3xl p-4 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
              RP
            </div>
            <div>
              <p className="text-xs font-bold text-white">RentPGMS Automated Billing</p>
              <p className="text-[10px] text-emerald-400">Meta Verified Business</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs space-y-2">
          <p className="text-slate-200">
            Hello <strong>Rahul Sharma</strong>, your rent invoice for July 2026 of{" "}
            <strong>₹12,500</strong> has been generated.
          </p>
          <p className="text-indigo-400 font-mono text-[11px] underline">
            pay.rentpgms.com/inv-9042
          </p>
          <span className="text-[9px] text-slate-400 block text-right">10:04 AM ✓✓</span>
        </div>

        <div className="bg-emerald-950/60 border border-emerald-500/30 rounded-xl p-3 text-xs space-y-1">
          <p className="text-emerald-300 font-bold">✅ Payment Received & Confirmed!</p>
          <p className="text-slate-300 text-[11px]">Rent Receipt #PDF-904 attached.</p>
          <span className="text-[9px] text-slate-400 block text-right">10:06 AM ✓✓</span>
        </div>
      </div>
    </div>
  );
}
