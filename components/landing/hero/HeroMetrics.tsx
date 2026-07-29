import React from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { fadeInUp } from "../animations/variants";
import { useLanguage } from "@/components/LanguageProvider";

export default function HeroMetrics() {
  const { t } = useLanguage();

  return (
    <motion.div
      variants={fadeInUp}
      className="pt-6 border-t border-slate-800/80 flex flex-wrap items-center gap-6 text-xs text-slate-400 font-medium"
    >
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
        <span>{t.noCreditCard}</span>
      </div>
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
        <span>{t.setupMinutes}</span>
      </div>
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
        <span>{t.metaVerified}</span>
      </div>
    </motion.div>
  );
}
