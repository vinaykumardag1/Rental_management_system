import React from "react";
import { Star } from "lucide-react";

interface TestimonialCardProps {
  quote: string;
  author: string;
  role: string;
  metrics: string;
  avatar: string;
  rating: number;
}

export default function TestimonialCard({
  quote,
  author,
  role,
  metrics,
  avatar,
  rating,
}: TestimonialCardProps) {
  return (
    <div className="p-8 rounded-3xl border border-slate-800 bg-slate-900/60 space-y-6 flex flex-col justify-between">
      <div className="space-y-4">
        <div className="flex gap-1 text-amber-400">
          {[...Array(rating)].map((_, starIdx) => (
            <Star key={starIdx} className="h-4 w-4 fill-amber-400" />
          ))}
        </div>
        <p className="text-sm text-slate-300 leading-relaxed italic">"{quote}"</p>
      </div>

      <div className="pt-4 border-t border-slate-800 flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-black text-xs shadow-md">
          {avatar}
        </div>
        <div>
          <h4 className="text-sm font-bold text-white">{author}</h4>
          <p className="text-xs text-slate-400">{role}</p>
          <span className="text-[10px] text-emerald-400 font-semibold block mt-0.5">{metrics}</span>
        </div>
      </div>
    </div>
  );
}
