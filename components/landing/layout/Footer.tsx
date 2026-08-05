import React from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import { Shield } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function Footer() {
  const { language, t } = useLanguage();

  return (
    <footer className="border-t border-slate-800/80 bg-slate-950 py-12 px-6 text-xs text-slate-400 relative z-10">
      <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        <div className="space-y-4 md:col-span-1">
          <Logo size="md" light />
          <p className="text-slate-400 leading-relaxed text-xs">
            {t.footerDesc}
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">
            {t.footerPillars}
          </h4>
          <ul className="space-y-2 text-slate-400">
            <li>
              <a href="#overview" className="hover:text-white transition">
                {t.roomsAndBeds}
              </a>
            </li>
            <li>
              <a href="#whatsapp" className="hover:text-white transition">
                {t.whatsapp}
              </a>
            </li>
            <li>
              <a href="#preview" className="hover:text-white transition">
                {language === "hi" ? "डायनेमिक यूपीआई भुगतान क्यूआर" : language === "te" ? "డైనమిక్ UPI చెల్లింపు QRలు" : "Dynamic UPI Payment QRs"}
              </a>
            </li>
            <li>
              <a href="#features" className="hover:text-white transition">
                {language === "hi" ? "किरायेदार पहचान तिजोरी" : language === "te" ? "టెనెంట్ ఐడెంటిటీ వాల్ట్" : "Tenant Identity Vault"}
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">{t.footerSolutions}</h4>
          <ul className="space-y-2 text-slate-400">
            <li>
              <a href="#pricing" className="hover:text-white transition">
                {language === "hi" ? "एकल संपत्ति मकान मालिक" : language === "te" ? "సింగిల్ ప్రాపర్టీ భూస్వాములు" : "Single Property Landlords"}
              </a>
            </li>
            <li>
              <a href="#pricing" className="hover:text-white transition">
                {language === "hi" ? "बहु-शाखा पीजी चेन" : language === "te" ? "మల్టీ-బ్రాంచ్ పిజి చైన్స్" : "Multi-Branch PG Chains"}
              </a>
            </li>
            <li>
              <a href="#pricing" className="hover:text-white transition">
                {language === "hi" ? "को-लिविंग उद्यम" : language === "te" ? "కో-లివింగ్ ఎంటర్‌ప్రైజెస్" : "Co-Living Enterprises"}
              </a>
            </li>
            <li>
              <a href="#contact-section" className="hover:text-white transition">
                {language === "hi" ? "कस्टम हार्डवेयर एकीकरण" : language === "te" ? "కస్టమ్ హార్డ్‌వేర్ ఇంటిగ్రేషన్" : "Custom Hardware Integration"}
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">
            {t.footerCompliance}
          </h4>
          <ul className="space-y-2 text-slate-400">
            <li className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <Shield className="h-3.5 w-3.5" /> {t.footerMetaVerified}
            </li>
            <li>
              <span>{t.footerEncryption}</span>
            </li>
            <li>
              <span>{t.footerUptime}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-7xl pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
        <span>{language === "hi" ? `© ${new Date().getFullYear()} RentPGMS प्लेटफॉर्म। सर्वाधिकार सुरक्षित।` : language === "te" ? `© ${new Date().getFullYear()} RentPGMS ప్లాట్‌ఫారమ్. అన్ని హక్కులు ప్రత్యేకించబడ్డాయి.` : `© ${new Date().getFullYear()} RentPGMS Platform. All rights reserved.`}</span>
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 sm:gap-6 text-slate-400">
          <Link href="/privacy" className="hover:text-cyan-400 transition">
            {t.footerPrivacy}
          </Link>
          <Link href="/terms?type=tenant" className="hover:text-cyan-400 transition">
            Tenant Terms
          </Link>
          <Link href="/terms?type=owner" className="hover:text-cyan-400 transition">
            Owner Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
