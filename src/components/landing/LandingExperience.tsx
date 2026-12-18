"use client";

import { MotionConfig } from "framer-motion";
import { ClosingSection } from "./ClosingSection";
import { FlowSection } from "./FlowSection";
import { HeroSection } from "./HeroSection";
import { LandingNavbar } from "./LandingNavbar";
import { ReconciliationPreview } from "./ReconciliationPreview";
import { RoiCalculator } from "./RoiCalculator";
import { VaultShowcase } from "./VaultShowcase";

export function LandingExperience() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#050608] text-[#F8FAFC]">
        <LandingNavbar />
        <main>
          <HeroSection />
          <VaultShowcase />
          <ReconciliationPreview />
          <FlowSection />
          <RoiCalculator />
        </main>
        <ClosingSection />
      </div>
    </MotionConfig>
  );
}
