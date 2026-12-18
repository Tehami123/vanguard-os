"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { BookCheck, FileInput, ScanLine, ShieldCheck, Workflow, Scale } from "lucide-react";
import type { FlowStage } from "./FlowPrism3D";
import { SceneFrame } from "./SceneFrame";
import { Reveal, SectionHeading, SpotlightCard } from "./primitives";

const FlowPrism3D = dynamic(() => import("./FlowPrism3D").then((mod) => mod.FlowPrism3D), {
  ssr: false,
  loading: () => <FlowFallback />,
});

function FlowFallback() {
  return (
    <div aria-hidden="true" className="absolute inset-0 flex items-center justify-between px-[12%]">
      {[0, 1, 2].map((index) => (
        <span key={index} className="size-16 rounded-full border border-[#06B6D4]/30 bg-[#0C0F16] shadow-[0_0_40px_-10px_rgba(6,182,212,0.6)]" />
      ))}
    </div>
  );
}

const STAGES: readonly { id: FlowStage; title: string; description: string; metric: string; icon: typeof FileInput }[] = [
  { id: "intake", title: "Intake", description: "Invoices captured from email, portals, and ERP.", metric: "1,284 today", icon: FileInput },
  { id: "policy", title: "Policy check", description: "Matched against orders, receipts, and contracts.", metric: "99.4% auto-cleared", icon: ScanLine },
  { id: "ledger", title: "Ledger posting", description: "Posted and balanced the moment it clears.", metric: "0 manual entries", icon: BookCheck },
];

const FEATURES = [
  {
    title: "Contract Rate Protection",
    description: "Every line priced against negotiated terms before a cent moves.",
    icon: ShieldCheck,
    glow: "emerald" as const,
    span: "md:col-span-2",
  },
  {
    title: "Smart Approval Rules",
    description: "Route spend by amount, entity, and risk — automatically.",
    icon: Workflow,
    glow: "cyan" as const,
    span: "",
  },
  {
    title: "Always-Balanced Ledger",
    description: "Every posting reconciled and audit-ready the instant it lands.",
    icon: Scale,
    glow: "silver" as const,
    span: "md:col-span-3",
  },
];

export function FlowSection() {
  const [activeStage, setActiveStage] = useState<FlowStage>("policy");

  return (
    <section id="workflow" aria-labelledby="workflow-title" className="relative scroll-mt-20 py-24 md:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_40%_at_50%_30%,rgba(6,182,212,0.07),transparent_70%)]" />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          id="workflow-title"
          eyebrow="Workflow"
          title="From inbox to ledger, untouched."
          description="Spend flows through one controlled path. Exceptions surface. Everything else just clears."
        />

        <Reveal className="mt-12">
          <SceneFrame
            label="Curved data ribbons carrying invoices from intake through a policy prism into the ledger"
            className="aspect-[16/9] w-full md:aspect-[21/8]"
            fallback={<FlowFallback />}
          >
            {({ active, reducedMotion }) => <FlowPrism3D active={active} reducedMotion={reducedMotion} activeStage={activeStage} />}
          </SceneFrame>
        </Reveal>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {STAGES.map((stage, index) => {
            const Icon = stage.icon;
            const isActive = stage.id === activeStage;
            return (
              <Reveal key={stage.id} delay={index * 0.08}>
                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveStage(stage.id)}
                  onPointerEnter={() => setActiveStage(stage.id)}
                  onFocus={() => setActiveStage(stage.id)}
                  className={`flex w-full flex-col gap-3 rounded-2xl border p-5 text-left backdrop-blur-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                    isActive ? "border-[#06B6D4]/35 bg-[#06B6D4]/[0.06]" : "border-white/10 bg-[#0C0F16]/70 hover:border-white/20"
                  }`}
                >
                  <span className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-medium text-[#F8FAFC]">
                      <Icon aria-hidden="true" className={`size-4 ${isActive ? "text-[#06B6D4]" : "text-[#94A3B8]"}`} />
                      {stage.title}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#94A3B8]">{stage.metric}</span>
                  </span>
                  <span className="text-sm leading-relaxed text-[#94A3B8]">{stage.description}</span>
                </button>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} delay={index * 0.08} className={feature.span}>
                <SpotlightCard glow={feature.glow} className="h-full p-7 md:p-8">
                  <div className="flex h-full flex-col gap-10">
                    <span className="flex size-11 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-b from-[#1E2530] to-[#0C0F16]">
                      <Icon aria-hidden="true" className="size-5 text-[#F8FAFC]" />
                    </span>
                    <div className="flex flex-col gap-2">
                      <h3 className="text-xl font-medium tracking-tight text-[#F8FAFC]">{feature.title}</h3>
                      <p className="max-w-md text-pretty leading-relaxed text-[#94A3B8]">{feature.description}</p>
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
