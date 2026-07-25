import React from "react";
import { featuresGrid } from "../constants/features";
import SectionHeading from "../common/SectionHeading";
import FeatureCard from "../common/FeatureCard";

export default function Features() {
  return (
    <section
      id="features"
      className="py-24 px-6 border-t border-slate-800/80 bg-slate-950/40 relative z-10"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Comprehensive Capability Suite"
          eyebrowColor="text-emerald-400"
          title="Everything You Need to Scale Your PG Empire."
          description="Built from the ground up to eliminate administrative drag and maximize yield per square foot."
          align="center"
          className="mb-16"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuresGrid.map((feature, i) => (
            <FeatureCard
              key={i}
              icon={feature.icon}
              iconColor={feature.iconColor}
              title={feature.title}
              desc={feature.desc}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
