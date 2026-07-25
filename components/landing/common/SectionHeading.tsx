import React from "react";

interface SectionHeadingProps {
  eyebrow: string;
  eyebrowColor?: string; // e.g. text-rose-400, text-emerald-400, text-indigo-400
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "center" | "left";
  className?: string;
}

export default function SectionHeading({
  eyebrow,
  eyebrowColor = "text-emerald-400",
  title,
  description,
  align = "center",
  className = "",
}: SectionHeadingProps) {
  const isCentered = align === "center";
  return (
    <div
      className={`space-y-4 ${
        isCentered ? "mx-auto max-w-3xl text-center" : "text-left"
      } ${className}`}
    >
      <span className={`text-xs font-bold uppercase tracking-widest block ${eyebrowColor}`}>
        {eyebrow}
      </span>
      <h2 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight leading-[1.15]">
        {title}
      </h2>
      {description && (
        <p
          className={`text-slate-400 text-sm sm:text-base leading-relaxed ${
            isCentered ? "max-w-xl mx-auto" : ""
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
