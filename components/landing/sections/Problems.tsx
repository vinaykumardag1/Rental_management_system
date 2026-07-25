import React from "react";
import { problemPoints } from "../constants/problems";
import SectionHeading from "../common/SectionHeading";

export default function Problems() {
  return (
    <section id="problems" className="py-24 px-6 relative z-10">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="The Hidden Costs of Legacy Management"
          eyebrowColor="text-rose-400"
          title={
            <>
              Traditional Rent Management is Broken. <br /> Here is Why.
            </>
          }
          description="Managing multiple properties with manual Excel sheets and unorganized WhatsApp chats creates chaos, financial leaks, and endless headaches."
          align="center"
          className="mb-16"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {problemPoints.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={i}
                className="p-8 rounded-2xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900/90 transition-all space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
                    <Icon className={`h-6 w-6 ${item.iconColor}`} />
                  </div>
                  <h3 className="text-xl font-bold text-white">{item.title}</h3>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-900/40 text-rose-200">
                    <strong className="text-rose-400 font-bold block mb-0.5">Problem:</strong>
                    {item.problem}
                  </div>
                  <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-900/40 text-emerald-200">
                    <strong className="text-emerald-400 font-bold block mb-0.5">
                      RentPGMS Solution:
                    </strong>
                    {item.solution}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
