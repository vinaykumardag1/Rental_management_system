import React from "react";
import Logo from "@/components/Logo";
import { Shield } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950 py-12 px-6 text-xs text-slate-400 relative z-10">
      <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        <div className="space-y-4 md:col-span-1">
          <Logo size="md" light />
          <p className="text-slate-400 leading-relaxed text-xs">
            The full-scale CRM & Operating System for modern PG networks, co-living franchises, and
            independent landlords.
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">
            Product Pillars
          </h4>
          <ul className="space-y-2 text-slate-400">
            <li>
              <a href="#overview" className="hover:text-white transition">
                Room & Bed Topology
              </a>
            </li>
            <li>
              <a href="#whatsapp" className="hover:text-white transition">
                WhatsApp Cloud API
              </a>
            </li>
            <li>
              <a href="#preview" className="hover:text-white transition">
                Dynamic UPI Payment QRs
              </a>
            </li>
            <li>
              <a href="#features" className="hover:text-white transition">
                Tenant Identity Vault
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Solutions</h4>
          <ul className="space-y-2 text-slate-400">
            <li>
              <a href="#pricing" className="hover:text-white transition">
                Single Property Landlords
              </a>
            </li>
            <li>
              <a href="#pricing" className="hover:text-white transition">
                Multi-Branch PG Chains
              </a>
            </li>
            <li>
              <a href="#pricing" className="hover:text-white transition">
                Co-Living Enterprises
              </a>
            </li>
            <li>
              <a href="#contact-section" className="hover:text-white transition">
                Custom Hardware Integration
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">
            Compliance & System
          </h4>
          <ul className="space-y-2 text-slate-400">
            <li className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <Shield className="h-3.5 w-3.5" /> Meta Cloud Verified
            </li>
            <li>
              <span>Bank-Grade AES-256 Encryption</span>
            </li>
            <li>
              <span>99.99% Uptime Guarantee</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-7xl pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
        <span>© {new Date().getFullYear()} RentPGMS Platform. All rights reserved.</span>
        <div className="flex items-center gap-6 text-slate-400">
          <a href="#" className="hover:text-white transition">
            Privacy Policy
          </a>
          <a href="#" className="hover:text-white transition">
            Terms of Service
          </a>
          <a href="#" className="hover:text-white transition">
            Security Audit
          </a>
        </div>
      </div>
    </footer>
  );
}
