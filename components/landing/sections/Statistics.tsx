import React from "react";
import StatCard from "../common/StatCard";
import { useLanguage } from "@/components/LanguageProvider";

export default function Statistics() {
  const { language, t } = useLanguage();

  const statisticsList = [
    { value: language === "hi" ? "₹45 करोड़+" : language === "te" ? "₹45 కోట్లు+" : "₹45 Cr+", label: t.statRentLbl, detail: t.statRentDet },
    { value: "99.4%", label: t.statSettlementLbl, detail: t.statSettlementDet },
    { value: "48,000+", label: t.statActiveLbl, detail: t.statActiveDet },
    { value: language === "hi" ? "15 घंटे/सप्ताह" : language === "te" ? "15 గంటలు/వారం" : "15 hrs/wk", label: t.statSavedLbl, detail: t.statSavedDet }
  ];

  return (
    <section className="py-20 px-6 border-b border-slate-800/80 relative z-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {statisticsList.map((stat, i) => (
            <StatCard
              key={i}
              value={stat.value}
              label={stat.label}
              detail={stat.detail}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
