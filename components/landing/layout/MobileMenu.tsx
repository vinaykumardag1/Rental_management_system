import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  setLanguage: (lang: any) => void;
  t: any;
  languageOptions: Array<{ value: string; label: string }>;
}

export default function MobileMenu({
  isOpen,
  onClose,
  language,
  setLanguage,
  t,
  languageOptions,
}: MobileMenuProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="lg:hidden border-t border-slate-800 bg-[#090d16] px-6 py-6 space-y-5 shadow-2xl"
        >
          <nav className="flex flex-col gap-3 text-base font-semibold text-slate-300">
            <a href="#overview" onClick={onClose} className="py-1.5 hover:text-white">{t.overview}</a>
            <a href="#problems" onClick={onClose} className="py-1.5 hover:text-white">{t.whyRentPGMS}</a>
            <a href="#preview" onClick={onClose} className="py-1.5 hover:text-white">{t.dashboard}</a>
            <a href="#features" onClick={onClose} className="py-1.5 hover:text-white">{t.features}</a>
            <a href="#whatsapp" onClick={onClose} className="py-1.5 hover:text-white">{t.whatsapp}</a>
            <a href="#pricing" onClick={onClose} className="py-1.5 hover:text-white">{t.pricing}</a>
            <a href="#faq" onClick={onClose} className="py-1.5 hover:text-white">{t.faq}</a>
          </nav>
          <div className="pt-4 border-t border-slate-800 flex flex-col gap-3">
            <select
              aria-label={t.language}
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-3 text-sm font-semibold text-slate-300"
            >
              {languageOptions.map((option) => (
                <option key={option.value} value={option.value} className="bg-slate-900 text-white">
                  {option.label}
                </option>
              ))}
            </select>
            <Link
              href="/login"
              onClick={onClose}
              className="w-full text-center py-3 text-sm font-bold text-slate-200 border border-slate-800 rounded-xl bg-slate-900"
            >
              {t.signIn}
            </Link>
            <a
              href="#contact-section"
              onClick={onClose}
              className="w-full text-center py-3 text-sm font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl shadow-lg"
            >
              {t.getStarted}
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
