import React from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { faqs } from "../constants/faq";
import { useFaq } from "../hooks/useFaq";
import SectionHeading from "../common/SectionHeading";

export default function FAQ() {
  const { openFaq, toggleFaq } = useFaq();

  return (
    <section id="faq" className="py-24 px-6 border-t border-slate-800/80 relative z-10">
      <div className="mx-auto max-w-3xl">
        <SectionHeading
          eyebrow="Got Questions?"
          eyebrowColor="text-indigo-400"
          title="Frequently Asked Questions"
          description="Everything you need to know about setting up RentPGMS for your PG or co-living network."
          align="center"
          className="mb-16"
        />

        <div className="space-y-4">
          {faqs.map((faq, i) => {
            const isOpen = openFaq === i;
            return (
              <div
                key={i}
                className="rounded-2xl border border-slate-800 bg-slate-900/80 overflow-hidden transition-colors"
              >
                <button
                  onClick={() => toggleFaq(i)}
                  className="w-full flex justify-between items-center p-6 text-left font-bold text-white hover:text-emerald-400 transition-colors"
                >
                  <span className="text-base pr-4">{faq.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-400 transition-transform duration-200 shrink-0 ${
                      isOpen ? "rotate-180 text-emerald-400" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="px-6 pb-6 border-t border-slate-800/60"
                    >
                      <p className="text-sm text-slate-300 leading-relaxed pt-4">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
