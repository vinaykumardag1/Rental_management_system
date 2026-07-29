import React from "react";
import { featuresGrid } from "../constants/features";
import SectionHeading from "../common/SectionHeading";
import FeatureCard from "../common/FeatureCard";
import { useLanguage } from "@/components/LanguageProvider";

export default function Features() {
  const { t } = useLanguage();

  const featuresList = [
    { icon: featuresGrid[0].icon, iconColor: featuresGrid[0].iconColor, title: t.feat1Title, desc: t.feat1Desc },
    { icon: featuresGrid[1].icon, iconColor: featuresGrid[1].iconColor, title: t.feat2Title, desc: t.feat2Desc },
    { icon: featuresGrid[2].icon, iconColor: featuresGrid[2].iconColor, title: t.feat3Title, desc: t.feat3Desc },
    { icon: featuresGrid[3].icon, iconColor: featuresGrid[3].iconColor, title: t.feat4Title, desc: t.feat4Desc },
    { icon: featuresGrid[4].icon, iconColor: featuresGrid[4].iconColor, title: t.feat5Title, desc: t.feat5Desc },
    { icon: featuresGrid[5].icon, iconColor: featuresGrid[5].iconColor, title: t.feat6Title, desc: t.feat6Desc },
    { icon: featuresGrid[6].icon, iconColor: featuresGrid[6].iconColor, title: t.feat7Title, desc: t.feat7Desc },
    { icon: featuresGrid[7].icon, iconColor: featuresGrid[7].iconColor, title: t.feat8Title, desc: t.feat8Desc },
    { icon: featuresGrid[8].icon, iconColor: featuresGrid[8].iconColor, title: t.feat9Title, desc: t.feat9Desc }
  ];

  return (
    <section
      id="features"
      className="py-24 px-6 border-t border-slate-800/80 bg-slate-950/40 relative z-10"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow={t.featEyebrow}
          eyebrowColor="text-emerald-400"
          title={t.featTitle}
          description={t.featDesc}
          align="center"
          className="mb-16"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuresList.map((feature, i) => (
            <FeatureCard
              key={i}
              icon={feature.icon}
              iconColor={feature.iconColor}
              title={feature.title}
              desc={feature.desc}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
