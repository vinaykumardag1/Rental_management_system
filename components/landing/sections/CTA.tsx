import React from "react";
import Link from "next/link";

export default function CTA() {
  return (
    <section className="py-20 px-6 relative z-10">
      <div className="mx-auto max-w-7xl">
        <div className="relative rounded-3xl bg-gradient-to-r from-indigo-900 via-slate-900 to-emerald-950 p-10 sm:p-16 text-center space-y-6 border border-slate-800 overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          <h2 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight max-w-2xl mx-auto">
            Ready to Upgrade Your PG Operations Today?
          </h2>

          <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto">
            Join 450+ PG brands and landlords collecting rent on autopilot with RentPGMS.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center items-center">
            <a
              href="#contact-section"
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm rounded-xl shadow-xl hover:scale-105 transition-all"
            >
              Start Free 14-Day Trial
            </a>
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm rounded-xl border border-slate-700 transition-all"
            >
              Console Login
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
