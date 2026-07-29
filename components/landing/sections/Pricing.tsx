import React from "react";
import { Check } from "lucide-react";
import { plans } from "../constants/plans";
import { usePricing } from "../hooks/usePricing";
import SectionHeading from "../common/SectionHeading";
import { useLanguage } from "@/components/LanguageProvider";

interface PricingProps {
  onSelectPlan: (planTitle: string) => void;
}

export default function Pricing({ onSelectPlan }: PricingProps) {
  const { isAnnual, toggleBilling } = usePricing();
  const { language, t } = useLanguage();

  const plansList = [
    {
      title: t.plan1Title,
      badge: t.plan1Badge,
      desc: t.plan1Desc,
      priceMonthly: plans[0].priceMonthly,
      priceAnnual: plans[0].priceAnnual,
      limits: { pgs: t.plan1LimitPgs, tenants: t.plan1LimitTenants },
      features: [
        t.plan1Feature1,
        t.plan1Feature2,
        t.plan1Feature3,
        t.plan1Feature4,
        t.plan1Feature5,
        t.plan1Feature6,
        t.plan1Feature7,
      ],
      cta: t.plan1Cta,
      popular: plans[0].popular,
    },
    {
      title: t.plan2Title,
      badge: t.plan2Badge,
      desc: t.plan2Desc,
      priceMonthly: plans[1].priceMonthly,
      priceAnnual: plans[1].priceAnnual,
      limits: { pgs: t.plan2LimitPgs, tenants: t.plan2LimitTenants },
      features: [
        t.plan2Feature1,
        t.plan2Feature2,
        t.plan2Feature3,
        t.plan2Feature4,
        t.plan2Feature5,
        t.plan2Feature6,
        t.plan2Feature7,
        t.plan2Feature8,
        t.plan2Feature9,
      ],
      cta: t.plan2Cta,
      popular: plans[1].popular,
    },
    {
      title: t.plan3Title,
      badge: t.plan3Badge,
      desc: t.plan3Desc,
      priceMonthly: plans[2].priceMonthly,
      priceAnnual: plans[2].priceAnnual,
      limits: { pgs: t.plan3LimitPgs, tenants: t.plan3LimitTenants },
      features: [
        t.plan3Feature1,
        t.plan3Feature2,
        t.plan3Feature3,
        t.plan3Feature4,
        t.plan3Feature5,
        t.plan3Feature6,
        t.plan3Feature7,
        t.plan3Feature8,
      ],
      cta: t.plan3Cta,
      popular: plans[2].popular,
    },
  ];

  return (
    <section id="pricing" className="py-24 px-6 border-t border-slate-800/80 relative z-10">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center space-y-4 mb-12">
          <SectionHeading
            eyebrow={t.priceEyebrow}
            eyebrowColor="text-indigo-400"
            title={t.priceTitle}
            description={t.priceDesc}
          />

          {/* Billing Cycle Toggle */}
          <div className="flex items-center justify-center gap-4 pt-6">
            <span className={`text-sm font-semibold ${!isAnnual ? "text-white" : "text-slate-400"}`}>
              {t.monthlyBilling}
            </span>
            <button
              aria-label="Toggle annual or monthly billing"
              onClick={toggleBilling}
              className="relative inline-flex h-6 w-12 items-center rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-colors focus:outline-none"
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isAnnual ? "translate-x-7" : "translate-x-1"
                }`}
              />
            </button>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-semibold ${isAnnual ? "text-white" : "text-slate-400"}`}>
                {t.annualBilling}
              </span>
              <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
                {t.savePercent}
              </span>
            </div>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {plansList.map((plan, i) => {
            const price = isAnnual ? plan.priceAnnual : plan.priceMonthly;
            return (
              <div
                key={i}
                className={`relative flex flex-col justify-between rounded-3xl p-8 transition-all ${
                  plan.popular
                    ? "border-2 border-emerald-500 bg-slate-900/95 shadow-2xl shadow-emerald-500/10 lg:-translate-y-2"
                    : "border border-slate-800 bg-slate-900/60"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-1 text-xs font-black uppercase tracking-wider text-white shadow-lg">
                    {plan.badge}
                  </div>
                )}

                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-white">{plan.title}</h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">{plan.desc}</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-semibold text-slate-300 space-y-1">
                    <div>
                      {language === "hi" ? "🏢 क्षमता:" : language === "te" ? "🏢 సామర్థ్యం:" : "🏢 Capacity:"} <span className="text-white font-bold">{plan.limits.pgs}</span>
                    </div>
                    <div>
                      {language === "hi" ? "👥 सक्रिय निवासी:" : language === "te" ? "👥 యాక్టివ్ నివాసితులు:" : "👥 Active Residents:"}{" "}
                      <span className="text-white font-bold">{plan.limits.tenants}</span>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-1 border-t border-slate-800 pt-6">
                    <span className="text-4xl font-black text-white">
                      ₹{price.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">{language === "hi" ? "/ महीना" : language === "te" ? "/ నెల" : "/ month"}</span>
                  </div>

                  <ul className="space-y-3 text-xs sm:text-sm text-slate-300 border-t border-slate-800 pt-6">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => onSelectPlan(plan.title)}
                  className={`mt-8 w-full rounded-xl py-3.5 text-center text-sm font-bold transition-all ${
                    plan.popular
                      ? "bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 text-white shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40"
                      : "bg-slate-800 text-white hover:bg-slate-700"
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
