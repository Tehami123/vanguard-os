"use client";

import { MotionConfig } from "framer-motion";
import { AmbientGlow } from "./AmbientGlow";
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
      <div className="relative min-h-screen overflow-x-clip bg-[#05070B] text-[#F8FAFC] antialiased">
        <AmbientGlow />
        <LandingNavbar />
        <main className="relative">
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
