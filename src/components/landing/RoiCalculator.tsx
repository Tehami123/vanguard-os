"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Calculator,
  Check,
  Clock,
  DollarSign,
  FileText,
  Globe2,
  TrendingUp,
} from "lucide-react";
import { GlowCard, type GlowAccent } from "./GlowCard";
import { usePrefersReducedMotion } from "./SmoothScrollProvider";
import {
  calculateRoi,
  formatCompactUsdMinor,
  formatMinorCurrency,
  SAAS_PLANS,
  type NavThemeMode,
  type RoiInputs,
} from "./types";

function SliderTrackFill({
  value,
  min,
  max,
  isLight,
}: {
  value: number;
  min: number;
  max: number;
  isLight: boolean;
}) {
  const ratio = ((value - min) / (max - min)) * 100;
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full ${
        isLight ? "bg-slate-200" : "bg-white/15"
      }`}
    >
      <div
        className="h-full bg-emerald-500 transition-[width] duration-75"
        style={{ width: `${ratio}%` }}
      />
    </div>
  );
}

interface RoiCalculatorProps {
  themeMode?: NavThemeMode;
}

export function RoiCalculator({ themeMode = "light" }: RoiCalculatorProps) {
  const [inputs, setInputs] = useState<RoiInputs>({
    monthlySpendK: 2250,
    monthlyInvoices: 1150,
    fxSharePercent: 35,
  });
  const prefersReducedMotion = usePrefersReducedMotion();
  const isLight = themeMode === "light";

  const result = useMemo(() => calculateRoi(inputs), [inputs]);
  const monthlySpendMinor = BigInt(inputs.monthlySpendK) * 100_000n;

  const roiFormatted = `${(result.roiMultipleTenths / 10n).toString()}.${(
    result.roiMultipleTenths % 10n
  ).toString()}x`;

  const cardSurfaceStyle: React.CSSProperties = {
    backgroundColor: "var(--vg-card-bg)",
    borderColor: "var(--vg-border)",
    color: "var(--vg-fg)",
  };

  const subSurfaceStyle: React.CSSProperties = {
    backgroundColor: "var(--vg-card-subtle)",
    borderColor: "var(--vg-border)",
    color: "var(--vg-fg)",
  };

  const cardShadowClass = isLight
    ? "shadow-[0_12px_36px_rgba(15,23,42,0.06)]"
    : "shadow-[0_18px_48px_rgba(0,0,0,0.45)]";

  const mutedText = isLight ? "text-[#475569]" : "text-[#94A3B8]";

  const breakdownTiles: readonly {
    label: string;
    value: string;
    note: string;
    accent: GlowAccent;
  }[] = [
    {
      label: "Rate Overcharges Caught",
      value: formatMinorCurrency(result.rateOverchargesMinor, "USD", {
        includeDecimals: false,
      }),
      note: "Contract rate-cap protection",
      accent: "amber",
    },
    {
      label: "Duplicate Bills Prevented",
      value: formatMinorCurrency(result.duplicateInvoicesMinor, "USD", {
        includeDecimals: false,
      }),
      note: "Automated PO & bill matching",
      accent: "sky",
    },
    {
      label: "FX Spread Savings",
      value: formatMinorCurrency(result.fxSpreadSavingsMinor, "USD", {
        includeDecimals: false,
      }),
      note: `42 bps on ${formatCompactUsdMinor(result.annualFxVolumeMinor)}/yr FX`,
      accent: "emerald",
    },
  ];

  return (
    <section
      id="roi-calculator"
      className="relative scroll-mt-16 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          style={{ borderColor: "var(--vg-border)" }}
          className="flex flex-col justify-between gap-4 border-b pb-8 md:flex-row md:items-end"
        >
          <div>
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-widest transition-colors duration-300 ${
                isLight
                  ? "border-emerald-600/25 bg-emerald-500/10 text-emerald-700"
                  : "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
              }`}
            >
              <Calculator className="h-3.5 w-3.5" />
              ROI CALCULATOR
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Estimate annual spend and FX savings.
            </h2>
          </div>
          <p
            style={{ color: "var(--vg-muted)" }}
            className="max-w-md text-sm leading-relaxed"
          >
            Adjust monthly AP volume, bill count, and FX share to project annual
            recovery and hours saved.
          </p>
        </motion.div>

        {/* Main Calculator Layout */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Sliders + Live Breakdown */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45, delay: 0.05, ease: "easeOut" }}
            className="lg:col-span-7"
          >
            <GlowCard
              themeMode={themeMode}
              accent="emerald"
              spotlightRadius={440}
              elevateOnHover={false}
              style={cardSurfaceStyle}
              className={`h-full rounded-2xl border p-6 sm:p-8 ${cardShadowClass}`}
              contentClassName="space-y-6"
            >
              {/* Monthly AP Spend ($50K - $10M) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="roi-ap-spend"
                    className="flex items-center gap-2 text-sm font-semibold"
                  >
                    <DollarSign className={`h-4 w-4 ${mutedText}`} />
                    Monthly AP Spend
                  </label>
                  <span
                    style={subSurfaceStyle}
                    className="rounded-md border px-3 py-1 font-mono text-sm font-semibold tabular-nums"
                  >
                    {formatCompactUsdMinor(monthlySpendMinor)} / mo
                  </span>
                </div>
                <div className="relative py-2">
                  <SliderTrackFill
                    value={inputs.monthlySpendK}
                    min={50}
                    max={10000}
                    isLight={isLight}
                  />
                  <input
                    id="roi-ap-spend"
                    type="range"
                    min={50}
                    max={10000}
                    step={50}
                    value={inputs.monthlySpendK}
                    onChange={(e) =>
                      setInputs((prev) => ({
                        ...prev,
                        monthlySpendK: Number(e.target.value),
                      }))
                    }
                    className="vanguard-slider relative z-10 w-full"
                  />
                </div>
                <div
                  className={`flex justify-between font-mono text-[11px] tabular-nums ${mutedText}`}
                >
                  <span>$50K</span>
                  <span>$2.5M</span>
                  <span>$5.0M</span>
                  <span>$10.0M</span>
                </div>
              </div>

              {/* Monthly Invoices (50 - 5,000) */}
              <div
                style={{ borderColor: "var(--vg-border)" }}
                className="space-y-3 border-t pt-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="roi-invoices"
                    className="flex items-center gap-2 text-sm font-semibold"
                  >
                    <FileText className={`h-4 w-4 ${mutedText}`} />
                    Monthly Invoices
                  </label>
                  <span
                    style={subSurfaceStyle}
                    className="rounded-md border px-3 py-1 font-mono text-sm font-semibold tabular-nums"
                  >
                    {inputs.monthlyInvoices.toLocaleString("en-US")} bills
                  </span>
                </div>
                <div className="relative py-2">
                  <SliderTrackFill
                    value={inputs.monthlyInvoices}
                    min={50}
                    max={5000}
                    isLight={isLight}
                  />
                  <input
                    id="roi-invoices"
                    type="range"
                    min={50}
                    max={5000}
                    step={50}
                    value={inputs.monthlyInvoices}
                    onChange={(e) =>
                      setInputs((prev) => ({
                        ...prev,
                        monthlyInvoices: Number(e.target.value),
                      }))
                    }
                    className="vanguard-slider relative z-10 w-full"
                  />
                </div>
                <div
                  className={`flex justify-between font-mono text-[11px] tabular-nums ${mutedText}`}
                >
                  <span>50</span>
                  <span>1,500</span>
                  <span>3,250</span>
                  <span>5,000</span>
                </div>
              </div>

              {/* FX Volume % (0% - 75%) */}
              <div
                style={{ borderColor: "var(--vg-border)" }}
                className="space-y-3 border-t pt-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="roi-fx"
                    className="flex items-center gap-2 text-sm font-semibold"
                  >
                    <Globe2 className={`h-4 w-4 ${mutedText}`} />
                    FX Volume Share
                  </label>
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-xs tabular-nums ${mutedText}`}
                    >
                      {inputs.fxSharePercent}% of spend
                    </span>
                    <span
                      style={subSurfaceStyle}
                      className="rounded-md border px-3 py-1 font-mono text-sm font-semibold tabular-nums"
                    >
                      {formatCompactUsdMinor(result.monthlyFxVolumeMinor)} / mo
                    </span>
                  </div>
                </div>
                <div className="relative py-2">
                  <SliderTrackFill
                    value={inputs.fxSharePercent}
                    min={0}
                    max={75}
                    isLight={isLight}
                  />
                  <input
                    id="roi-fx"
                    type="range"
                    min={0}
                    max={75}
                    step={5}
                    value={inputs.fxSharePercent}
                    onChange={(e) =>
                      setInputs((prev) => ({
                        ...prev,
                        fxSharePercent: Number(e.target.value),
                      }))
                    }
                    className="vanguard-slider relative z-10 w-full"
                  />
                </div>
                <div
                  className={`flex justify-between font-mono text-[11px] tabular-nums ${mutedText}`}
                >
                  <span>0%</span>
                  <span>25%</span>
                  <span>50%</span>
                  <span>75%</span>
                </div>
              </div>

              {/* Annual Recovery Readout Panel */}
              <div
                style={subSurfaceStyle}
                className="rounded-xl border p-5"
              >
                <div
                  style={{ borderColor: "var(--vg-border)" }}
                  className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"
                >
                  <div>
                    <div
                      className={`font-mono text-[10px] uppercase tracking-wider ${mutedText}`}
                    >
                      ESTIMATED ANNUAL SAVINGS
                    </div>
                    <div
                      className={`mt-1 font-mono text-3xl font-semibold tracking-tight tabular-nums transition-colors duration-300 sm:text-4xl ${
                        isLight ? "text-emerald-700" : "text-emerald-400"
                      }`}
                    >
                      {formatMinorCurrency(
                        result.totalAnnualSavingsMinor,
                        "USD",
                        { includeDecimals: false },
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-start gap-1 sm:items-end">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums transition-colors duration-300 ${
                        isLight
                          ? "border-emerald-600/25 bg-emerald-500/10 text-emerald-700"
                          : "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      <TrendingUp className="h-3.5 w-3.5" />
                      {roiFormatted} ROI
                    </span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${mutedText}`}
                    >
                      Payback in ~{result.paybackDays.toString()} days
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {breakdownTiles.map((item) => (
                    <GlowCard
                      key={item.label}
                      themeMode={themeMode}
                      accent={item.accent}
                      spotlightRadius={210}
                      style={cardSurfaceStyle}
                      className="rounded-lg border p-3.5"
                    >
                      <div className={`font-mono text-[10px] uppercase ${mutedText}`}>
                        {item.label}
                      </div>
                      <div className="mt-1 font-mono text-lg font-semibold tabular-nums">
                        {item.value}
                      </div>
                      <div
                        className={`mt-0.5 font-mono text-[10px] tabular-nums ${mutedText}`}
                      >
                        {item.note}
                      </div>
                    </GlowCard>
                  ))}

                  <GlowCard
                    themeMode={themeMode}
                    accent="indigo"
                    spotlightRadius={210}
                    style={cardSurfaceStyle}
                    className="rounded-lg border p-3.5"
                  >
                    <div
                      className={`flex items-center gap-1.5 font-mono text-[10px] uppercase ${mutedText}`}
                    >
                      <Clock className="h-3 w-3 text-emerald-500" />
                      Hours Saved on Close
                    </div>
                    <div
                      className={`mt-1 font-mono text-lg font-semibold tabular-nums transition-colors duration-300 ${
                        isLight ? "text-emerald-700" : "text-emerald-400"
                      }`}
                    >
                      {Number(result.hoursSavedAnnually).toLocaleString("en-US")}{" "}
                      hrs / yr
                    </div>
                    <div
                      className={`mt-0.5 font-mono text-[10px] tabular-nums ${mutedText}`}
                    >
                      Automated coding &amp; reconciliation
                    </div>
                  </GlowCard>
                </div>
              </div>
            </GlowCard>
          </motion.div>

          {/* Right: Recommended SaaS Plan */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45, delay: 0.12, ease: "easeOut" }}
            className="flex flex-col justify-between gap-4 lg:col-span-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span
                  className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${mutedText}`}
                >
                  RECOMMENDED PLAN
                </span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${mutedText}`}
                >
                  ANNUAL AP: {formatCompactUsdMinor(result.annualSpendMinor)}
                </span>
              </div>

              {SAAS_PLANS.map((plan) => {
                const isRecommended = plan.id === result.recommendedPlan.id;
                return (
                  <motion.div
                    key={plan.id}
                    layout
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 320, damping: 30 }
                    }
                  >
                    <GlowCard
                      themeMode={themeMode}
                      accent={isRecommended ? "emerald" : "slate"}
                      spotlightRadius={280}
                      elevateOnHover={false}
                      style={{
                        backgroundColor: "var(--vg-card-bg)",
                        color: "var(--vg-fg)",
                      }}
                      className={`rounded-xl border p-5 transition-all duration-300 ${
                        isLight
                          ? isRecommended
                            ? "border-emerald-600 shadow-[0_12px_36px_rgba(16,185,129,0.12)]"
                            : "border-slate-200 opacity-75 hover:opacity-100"
                          : isRecommended
                            ? "border-emerald-500/50 shadow-[0_12px_36px_rgba(16,185,129,0.12)]"
                            : "border-white/10 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-semibold">
                              {plan.name}
                            </h3>
                            {isRecommended && (
                              <span
                                className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                                  isLight
                                    ? "border-emerald-600/30 bg-emerald-500/10 text-emerald-700"
                                    : "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                                }`}
                              >
                                Recommended
                              </span>
                            )}
                          </div>
                          <p className={`mt-1 text-xs ${mutedText}`}>
                            {plan.tagline}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-lg font-semibold tabular-nums">
                            {formatMinorCurrency(plan.monthlyFeeMinor, "USD", {
                              includeDecimals: false,
                            })}
                          </div>
                          <div className={`font-mono text-[10px] ${mutedText}`}>
                            / month
                          </div>
                        </div>
                      </div>

                      <div
                        className={`mt-3 flex flex-wrap gap-2 font-mono text-[10px] tabular-nums ${mutedText}`}
                      >
                        <span
                          style={subSurfaceStyle}
                          className="rounded border px-2 py-0.5"
                        >
                          {plan.spendCeilingLabel}
                        </span>
                        <span
                          style={subSurfaceStyle}
                          className="rounded border px-2 py-0.5"
                        >
                          {plan.invoiceCeilingLabel}
                        </span>
                      </div>

                      {isRecommended && (
                        <ul
                          style={{ borderColor: "var(--vg-border)" }}
                          className="mt-4 space-y-1.5 border-t pt-3"
                        >
                          {plan.highlights.map((item) => (
                            <li
                              key={item}
                              className="flex items-center gap-2 text-xs"
                            >
                              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </GlowCard>
                  </motion.div>
                );
              })}
            </div>

            <GlowCard
              themeMode={themeMode}
              accent="emerald"
              spotlightRadius={280}
              elevateOnHover={false}
              style={cardSurfaceStyle}
              className={`rounded-xl border p-5 ${cardShadowClass}`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className={`font-medium ${mutedText}`}>
                  Net Annual Savings After Fee
                </span>
                <span
                  className={`font-mono text-sm font-semibold tabular-nums transition-colors duration-300 ${
                    isLight ? "text-emerald-700" : "text-emerald-400"
                  }`}
                >
                  {formatMinorCurrency(result.netSavingsMinor, "USD", {
                    includeDecimals: false,
                  })}{" "}
                  / yr
                </span>
              </div>
              <Link
                href="/ap-reconciliation"
                className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-xs font-semibold tracking-tight transition-colors duration-300 ${
                  isLight
                    ? "bg-[#090D16] text-white hover:bg-slate-800"
                    : "bg-[#F8FAFC] text-[#06070A] hover:bg-white"
                }`}
              >
                Launch Demo Workspace
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </GlowCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
