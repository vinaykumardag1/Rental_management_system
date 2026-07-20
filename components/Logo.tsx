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
        <div className={`relative flex items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 shadow-md shadow-emerald-500/25 ${currentSize.icon}`}>
          <svg viewBox="0 0 100 100" className="w-3/4 h-3/4 fill-none" stroke="currentColor">
            <path
              d="M50 20 L78 42 V78 C78 81.5 75.2 84 71.5 84 H28.5 C24.8 84 22 81.5 22 78 V42 L50 20 Z"
              className="fill-white/20 stroke-white stroke-[4.5]"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="42" y="52" width="16" height="26" rx="3" className="fill-amber-400" />
            <circle cx="50" cy="40" r="5" className="fill-amber-200" />
          </svg>
        </div>
      )}

      {variant !== "iconOnly" && (
        <div className="flex flex-col leading-none">
          <div className={`font-black tracking-tight ${currentSize.text}`}>
            <span className={light ? "text-amber-400" : "text-amber-500 dark:text-amber-400"}>Rent</span>
            <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent">PGMS</span>
          </div>
          <span className={`font-extrabold uppercase tracking-widest ${currentSize.sub} ${light ? "text-emerald-400" : "text-emerald-600 dark:text-emerald-400"}`}>
            SIMPLIFYING PG &amp; RENT MANAGEMENT
          </span>
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg">
        {logoContent}
      </Link>
    );
  }

  return logoContent;
}
