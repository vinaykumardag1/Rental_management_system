import React from "react";
import { testimonials } from "../constants/testimonials";
import SectionHeading from "../common/SectionHeading";
import TestimonialCard from "../common/TestimonialCard";

export default function Testimonials() {
  return (
    <section
      className="py-24 px-6 border-t border-slate-800/80 bg-slate-950/40 relative z-10"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Customer Success Stories"
          eyebrowColor="text-emerald-400"
          title="Loved by Modern Property Operators."
          description="Read how PG owners across Bangalore, Hyderabad, and Pune transformed their daily business operations."
          align="center"
          className="mb-16"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <TestimonialCard
              key={i}
              quote={t.quote}
              author={t.author}
              role={t.role}
              metrics={t.metrics}
              avatar={t.avatar}
              rating={t.rating}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
