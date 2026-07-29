import React from "react";
import { QrCode, MessageSquare, Building2, BarChart3 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export type TabId = "ledger" | "whatsapp" | "rooms" | "analytics";

interface DashboardTabsProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
}

export default function DashboardTabs({ activeTab, setActiveTab }: DashboardTabsProps) {
  const { t } = useLanguage();

  const tabs = [
    { id: "ledger" as TabId, label: t.tabLedger, icon: QrCode },
    { id: "whatsapp" as TabId, label: t.tabWhatsApp, icon: MessageSquare },
    { id: "rooms" as TabId, label: t.tabRooms, icon: Building2 },
    { id: "analytics" as TabId, label: t.tabAnalytics, icon: BarChart3 },
  ];

  return (
    <div className="flex flex-wrap justify-center gap-2 pt-4">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              isActive
                ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20"
                : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
