import React from "react";
import { trustedBrands } from "../constants/brands";
import { useLanguage } from "@/components/LanguageProvider";

export default function TrustedBrands() {
  const { t } = useLanguage();

  return (
    <section className="border-y border-slate-800/80 bg-slate-950/50 py-10 px-6 relative z-10">
      <div className="mx-auto max-w-7xl">
        <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-400 mb-8">
          {t.trustedByBrands}
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 items-center">
          {trustedBrands.map((brand, i) => (
            <div
              key={i}
              className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-800/60 bg-slate-900/40 hover:bg-slate-900/80 hover:border-slate-700 transition-all text-center"
            >
              <span className="text-sm font-bold text-slate-200">{brand.name}</span>
              <span className="text-[10px] font-semibold text-emerald-400 mt-1">{brand.tag}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
