import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import Logo from "@/components/Logo";
import { useLanguage, LANGUAGE_OPTIONS } from "@/components/LanguageProvider";
import MobileMenu from "./MobileMenu";

export default function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#090d16]/80 backdrop-blur-xl transition-all">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Logo size="md" light />

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold text-slate-300">
          <a href="#overview" className="hover:text-white transition-colors">{t.overview}</a>
          <a href="#problems" className="hover:text-white transition-colors">{t.whyRentPGMS}</a>
          {/* <a href="#preview" className="hover:text-white transition-colors">{t.dashboard}</a> */}
          <a href="#features" className="hover:text-white transition-colors">{t.features}</a>
          {/* <a href="#whatsapp" className="hover:text-white transition-colors">{t.whatsapp}</a> */}
          <a href="#pricing" className="hover:text-white transition-colors">{t.pricing}</a>
          <a href="#faq" className="hover:text-white transition-colors">{t.faq}</a>
        </nav>

        {/* Right Action Menu */}
        <div className="hidden md:flex items-center gap-4">
          <select
            aria-label={t.language}
            value={language}
            onChange={(e) => setLanguage(e.target.value as typeof language)}
            className="rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-slate-300 shadow-sm hover:border-slate-700 transition focus:outline-none"
          >
            {LANGUAGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value} className="bg-slate-900 text-white">
                {option.label}
              </option>
            ))}
          </select>

          <Link
            href="/login"
            className="text-sm font-semibold text-slate-300 hover:text-white transition px-3 py-2"
          >
            {t.signIn}
          </Link>

          <a
            href="#contact-section"
            className="group relative inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 hover:shadow-emerald-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>{t.getStarted}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          aria-label="Toggle navigation menu"
          className="lg:hidden p-2 rounded-xl border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-900 focus:outline-none"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Nav Dropdown */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        language={language}
        setLanguage={setLanguage}
        t={t}
        languageOptions={LANGUAGE_OPTIONS}
      />
    </header>
  );
}
