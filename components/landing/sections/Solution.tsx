import React from "react";
import { Check } from "lucide-react";
import SectionHeading from "../common/SectionHeading";

export default function Solution() {
  const benefits = [
    {
      title: "Zero Manual Reconciliation",
      desc: "Payments clear automatically via UPI webhooks. No matching screenshots needed.",
    },
    {
      title: "3x Faster Rent Recovery",
      desc: "Automated WhatsApp pre-due reminders ensure rent arrives on the 1st of every month.",
    },
    {
      title: "Complete Room & Bed Control",
      desc: "Track room occupancy, bed availability, and tenant move-outs in real-time.",
    },
    {
      title: "100% Tax & Audit Ready",
      desc: "Download clean ledger exports, expense summaries, and GST receipts in one click.",
    },
  ];

  return (
    <section className="py-24 px-6 bg-slate-950/60 border-y border-slate-800/80 relative z-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <SectionHeading
              eyebrow="The Modern Solution"
              eyebrowColor="text-emerald-400"
              title="Turn Property Chaos Into Smooth Autopilot."
              description="RentPGMS bridges room topology, payment collection, WhatsApp communication, and tenant maintenance into a single seamless workflow."
              align="left"
            />

            <div className="space-y-4 pt-2">
              {benefits.map((benefit, idx) => (
                <div
                  key={idx}
                  className="flex gap-4 items-start p-4 rounded-xl border border-slate-800/80 bg-slate-900/60"
                >
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0 mt-0.5">
                    <Check className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white">{benefit.title}</h4>
                    <p className="text-xs text-slate-400 mt-1">{benefit.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Graphic Showcase */}
          <div className="lg:col-span-6 relative">
            <div className="p-6 rounded-3xl border border-slate-800 bg-slate-900/90 shadow-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                  Automated Rent Settlement Engine
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                  Active
                </span>
              </div>

              {/* Timeline Graphic */}
              <div className="space-y-4">
                <div className="flex gap-4 items-center p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="h-8 w-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">
                    01
                  </div>
                  <div className="text-xs">
                    <span className="font-bold text-white block">Auto Invoice Generation</span>
                    <span className="text-slate-400">
                      Rent bill generated on 25th of month with dynamic UPI QR code.
                    </span>
                  </div>
                </div>

                <div className="flex gap-4 items-center p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="h-8 w-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                    02
                  </div>
                  <div className="text-xs">
                    <span className="font-bold text-white block">WhatsApp Automated Dispatch</span>
                    <span className="text-slate-400">
                      Meta API pushes text notification & payment link directly to tenant.
                    </span>
                  </div>
                </div>

                <div className="flex gap-4 items-center p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="h-8 w-8 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-xs shrink-0">
                    03
                  </div>
                  <div className="text-xs">
                    <span className="font-bold text-white block">Instant Settlement & Receipt</span>
                    <span className="text-slate-400">
                      Tenant pays via PhonePe/GPay. PDF receipt auto-sent & ledger updated.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
