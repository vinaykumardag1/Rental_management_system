"use client";

import React from "react";
import BackgroundEffects from "@/components/landing/layout/BackgroundEffects";
import AnnouncementBanner from "@/components/landing/layout/AnnouncementBanner";
import Navbar from "@/components/landing/layout/Navbar";
import Hero from "@/components/landing/hero/Hero";
import TrustedBrands from "@/components/landing/sections/TrustedBrands";
import Statistics from "@/components/landing/sections/Statistics";
import Problems from "@/components/landing/sections/Problems";
import Solution from "@/components/landing/sections/Solution";
import InteractivePreview from "@/components/landing/sections/InteractivePreview";
import Features from "@/components/landing/sections/Features";
import WhatsAppAutomation from "@/components/landing/sections/WhatsAppAutomation";
import Pricing from "@/components/landing/sections/Pricing";
import Testimonials from "@/components/landing/sections/Testimonials";
import FAQ from "@/components/landing/sections/FAQ";
import Contact from "@/components/landing/sections/Contact";
import CTA from "@/components/landing/sections/CTA";
import Footer from "@/components/landing/layout/Footer";
import { useContactForm } from "@/components/landing/hooks/useContactForm";

export default function LandingPage() {
  const contactForm = useContactForm();

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 font-sans selection:bg-indigo-500 selection:text-white antialiased">
      <BackgroundEffects />
      <AnnouncementBanner />
      <Navbar />

      <main className="relative z-10">
        <Hero />
        <TrustedBrands />
        <Statistics />
        <Problems />
        <Solution />
        <InteractivePreview />
        <Features />
        <WhatsAppAutomation />
        <Pricing onSelectPlan={contactForm.selectPlan} />
        {/* <Testimonials /> */}
        <FAQ />
        <Contact
          formData={contactForm.formData}
          setFormData={contactForm.setFormData}
          loading={contactForm.loading}
          success={contactForm.success}
          error={contactForm.error}
          submit={contactForm.submit}
          reset={contactForm.reset}
        />
        <CTA />
      </main>

      <Footer />
    </div>
  );
}