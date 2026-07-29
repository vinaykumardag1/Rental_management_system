import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { fadeInUp } from "../animations/variants";
import { useLanguage } from "@/components/LanguageProvider";

export default function HeroActions() {
  const { t } = useLanguage();

  return (
    <motion.div
      variants={fadeInUp}
      className="pt-4 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center"
    >
      <a
        href="#contact-section"
        className="group rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 px-7 py-4 text-base font-bold text-white shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3"
      >
        <span>{t.heroCtaTrial}</span>
        <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
      </a>

      <a
        href="#preview"
        className="rounded-xl border border-slate-800 bg-slate-900/80 px-6 py-4 text-base font-semibold text-slate-300 hover:text-white hover:bg-slate-800 hover:border-slate-700 transition-all flex items-center justify-center gap-2"
      >
        <LayoutDashboard className="h-5 w-5 text-indigo-400" />
        <span>{t.heroCtaDemo}</span>
      </a>
    </motion.div>
  );
}
