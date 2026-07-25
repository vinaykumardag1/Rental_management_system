import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  pulse?: boolean;
  pulseColor?: string;
  className?: string;
}

export default function Badge({
  children,
  pulse = false,
  pulseColor = "bg-emerald-400",
  className = "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
}: BadgeProps) {
  return (
    <div className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold backdrop-blur-md ${className}`}>
      {pulse && (
        <span className={`flex h-2 w-2 rounded-full animate-pulse ${pulseColor}`} />
      )}
      <span>{children}</span>
    </div>
  );
}
