import React from "react";
import { Zap, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function WhatsAppAutomation() {
  const { t } = useLanguage();

  const points = [
    t.waPoint1,
    t.waPoint2,
    t.waPoint3,
    t.waPoint4,
  ];

  return (
    <section
      id="whatsapp"
      className="py-24 px-6 relative overflow-hidden border-t border-slate-800/80 z-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
              <Zap className="h-3.5 w-3.5" /> {t.waEyebrow}
            </div>
            <h2 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight leading-[1.15]">
              {t.waTitle}
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {t.waDesc}
            </p>

            <div className="space-y-3 pt-2 text-sm text-slate-300">
              {points.map((point, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="p-8 rounded-3xl border border-slate-800 bg-slate-900/90 shadow-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
                  {t.waLiveLog}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {t.waStatus}
                </span>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-white">{t.waReminderTitle}</p>
                    <p className="text-slate-400">{t.waRecipient}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">
                    {t.waDelivered}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-white">{t.waReceiptTitle}</p>
                    <p className="text-slate-400">{t.waReceiptDesc}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">
                    {t.waDelivered}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
