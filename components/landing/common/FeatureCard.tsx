import React from "react";
import { LucideIcon } from "lucide-react";

interface FeatureCardProps {
  icon: LucideIcon;
  iconColor?: string;
  title: string;
  desc: string;
}

export default function FeatureCard({
  icon: Icon,
  iconColor = "text-indigo-500",
  title,
  desc,
}: FeatureCardProps) {
  return (
    <div className="group p-8 rounded-2xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900/90 hover:border-slate-700 transition-all space-y-4">
      <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 w-fit group-hover:scale-110 transition-transform">
        <Icon className={`h-6 w-6 ${iconColor}`} />
      </div>
      <h3 className="text-xl font-bold text-white">{title}</h3>
      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{desc}</p>
    </div>
  );
}
