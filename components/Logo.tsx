"use client";

import React from "react";
import Link from "next/link";

interface LogoProps {
  variant?: "full" | "iconOnly" | "textOnly";
  size?: "sm" | "md" | "lg" | "xl";
  light?: boolean;
  href?: string;
  className?: string;
}

export default function Logo({
  variant = "full",
  size = "md",
  light = false,
  href = "/",
  className = "",
}: LogoProps) {
  const sizeMap = {
    sm: { icon: "h-7 w-7", text: "text-lg", sub: "text-[9px]" },
    md: { icon: "h-9 w-9", text: "text-xl", sub: "text-[10px]" },
    lg: { icon: "h-11 w-11", text: "text-2xl", sub: "text-[11px]" },
    xl: { icon: "h-14 w-14", text: "text-3xl", sub: "text-[12px]" },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  const logoContent = (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {variant !== "textOnly" && (
        <div className={`relative flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 shadow-md shadow-indigo-500/20 ${currentSize.icon}`}>
          <svg viewBox="0 0 100 100" className="w-3/4 h-3/4 fill-none" stroke="currentColor">
            <path
              d="M50 22 L76 42 V78 C76 81.3 73.3 84 70 84 H30 C26.7 84 24 81.3 24 78 V42 L50 22 Z"
              className="fill-white/20 stroke-white stroke-[4.5]"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="42" y="54" width="16" height="24" rx="3" className="fill-white" />
            <circle cx="50" cy="42" r="5" className="fill-sky-400" />
          </svg>
        </div>
      )}

      {variant !== "iconOnly" && (
        <div className="flex flex-col leading-none">
          <div className={`font-black tracking-tight ${currentSize.text} ${light ? "text-white" : "text-slate-900"}`}>
            Rent<span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">PGMS</span>
          </div>
          <span className={`font-bold uppercase tracking-widest ${currentSize.sub} ${light ? "text-slate-400" : "text-slate-500"}`}>
            PG &amp; Co-Living CRM
          </span>
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg">
        {logoContent}
      </Link>
    );
  }

  return logoContent;
}
