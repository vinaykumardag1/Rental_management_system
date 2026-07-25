import React from "react";
import { motion } from "framer-motion";
import { staggerContainer } from "../animations/variants";
import HeroContent from "./HeroContent";
import HeroActions from "./HeroActions";
import HeroMetrics from "./HeroMetrics";
import HeroDashboard from "./HeroDashboard";

export default function Hero() {
  return (
    <section id="overview" className="relative pt-16 pb-20 lg:pt-28 lg:pb-36 overflow-hidden px-6">
      <div className="mx-auto max-w-7xl">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center"
        >
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <HeroContent />
            <HeroActions />
            <HeroMetrics />
          </div>

          {/* Right Hero Visual Mockup */}
          <HeroDashboard />
        </motion.div>
      </div>
    </section>
  );
}
