import React from "react";
import { statistics } from "../constants/statistics";
import StatCard from "../common/StatCard";

export default function Statistics() {
  return (
    <section className="py-20 px-6 border-b border-slate-800/80 relative z-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {statistics.map((stat, i) => (
            <StatCard
              key={i}
              value={stat.value}
              label={stat.label}
              detail={stat.detail}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
