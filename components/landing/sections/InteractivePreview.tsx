import React, { useState } from "react";
import SectionHeading from "../common/SectionHeading";
import DashboardTabs, { TabId } from "../preview/DashboardTabs";
import LedgerTab from "../preview/LedgerTab";
import WhatsAppTab from "../preview/WhatsAppTab";
import RoomsTab from "../preview/RoomsTab";
import AnalyticsTab from "../preview/AnalyticsTab";

export default function InteractivePreview() {
  const [activeTab, setActiveTab] = useState<TabId>("ledger");

  return (
    <section id="preview" className="py-24 px-6 relative z-10">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center space-y-4 mb-12">
          <SectionHeading
            eyebrow="Interactive Product Tour"
            eyebrowColor="text-indigo-400"
            title="Designed for Speed. Built for Scale."
            description="Take a live look at how RentPGMS organizes properties, ledgers, WhatsApp notifications, and analytics."
          />

          <DashboardTabs activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>

        {/* Interactive Tab Viewport */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
          {activeTab === "ledger" && <LedgerTab />}
          {activeTab === "whatsapp" && <WhatsAppTab />}
          {activeTab === "rooms" && <RoomsTab />}
          {activeTab === "analytics" && <AnalyticsTab />}
        </div>
      </div>
    </section>
  );
}
