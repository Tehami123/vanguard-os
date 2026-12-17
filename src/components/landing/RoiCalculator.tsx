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
import {
  calculateRoi,
  formatCompactUsdMinor,
  formatMinorCurrency,
  SAAS_PLANS,
  type RoiInputs,
} from "./types";

function SliderTrackFill({
  value,
  min,
  max,
}: {
  value: number;
  min: number;
  max: number;
}) {
  const ratio = ((value - min) / (max - min)) * 100;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-zinc-200">
      <div
        className="h-full bg-emerald-600 transition-[width] duration-75"
        style={{ width: `${ratio}%` }}
      />
    </div>
  );
}

export function RoiCalculator() {
  const [inputs, setInputs] = useState<RoiInputs>({
    monthlySpendK: 2250, // $2.25M / month
    monthlyInvoices: 1150,
    fxSharePercent: 35,
  });

  const result = useMemo(() => calculateRoi(inputs), [inputs]);
  const monthlySpendMinor = BigInt(inputs.monthlySpendK) * 100_000n;

  const roiFormatted = `${(result.roiMultipleTenths / 10n).toString()}.${(
    result.roiMultipleTenths % 10n
  ).toString()}x`;

  return (
    <section
      id="roi-calculator"
      className="relative scroll-mt-16 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div
          style={{ borderColor: "var(--vg-border)" }}
          className="flex flex-col justify-between gap-4 border-b pb-8 md:flex-row md:items-end"
        >
          <div>
            <div
              style={{
                backgroundColor: "var(--vg-badge-bg)",
                color: "var(--vg-badge-fg)",
                borderColor: "var(--vg-border)",
              }}
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-widest"
            >
              <Calculator className="h-3.5 w-3.5" />
              INTERACTIVE ROI &amp; LEAKAGE CALCULATOR
            </div>
            <h2
              style={{ color: "var(--vg-fg)" }}
              className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Model your annual treasury &amp; AP recovery.
            </h2>
          </div>
          <p
            style={{ color: "var(--vg-muted)" }}
            className="max-w-md text-sm leading-relaxed"
          >
            Dial in monthly AP volume, invoice throughput, and FX share to
            benchmark capital recovered and hours saved on month-end close.
          </p>
        </div>

        {/* Main Calculator Layout */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Sliders + Live Leakage Breakdown */}
          <div className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            {/* Monthly AP Spend ($50K - $10M) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="roi-ap-spend"
                  className="flex items-center gap-2 text-sm font-semibold text-zinc-900"
                >
                  <DollarSign className="h-4 w-4 text-zinc-500" />
                  Monthly AP Spend
                </label>
                <span className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-1 font-mono text-sm font-semibold tabular-nums text-zinc-950">
                  {formatCompactUsdMinor(monthlySpendMinor)} / mo
                </span>
              </div>
              <div className="relative py-2">
                <SliderTrackFill
                  value={inputs.monthlySpendK}
                  min={50}
                  max={10000}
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
              <div className="flex justify-between font-mono text-[11px] tabular-nums text-zinc-500">
                <span>$50K</span>
                <span>$2.5M</span>
                <span>$5.0M</span>
                <span>$10.0M</span>
              </div>
            </div>

            {/* Monthly Invoices (50 - 5,000) */}
            <div className="space-y-3 border-t border-zinc-100 pt-6">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="roi-invoices"
                  className="flex items-center gap-2 text-sm font-semibold text-zinc-900"
                >
                  <FileText className="h-4 w-4 text-zinc-500" />
                  Monthly Invoices
                </label>
                <span className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-1 font-mono text-sm font-semibold tabular-nums text-zinc-950">
                  {inputs.monthlyInvoices.toLocaleString("en-US")} invoices
                </span>
              </div>
              <div className="relative py-2">
                <SliderTrackFill
                  value={inputs.monthlyInvoices}
                  min={50}
                  max={5000}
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
              <div className="flex justify-between font-mono text-[11px] tabular-nums text-zinc-500">
                <span>50</span>
                <span>1,500</span>
                <span>3,250</span>
                <span>5,000</span>
              </div>
            </div>

            {/* FX Volume % (0% - 75%) */}
            <div className="space-y-3 border-t border-zinc-100 pt-6">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="roi-fx"
                  className="flex items-center gap-2 text-sm font-semibold text-zinc-900"
                >
                  <Globe2 className="h-4 w-4 text-zinc-500" />
                  FX Volume %
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs tabular-nums text-zinc-500">
                    {inputs.fxSharePercent}% of spend
                  </span>
                  <span className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-1 font-mono text-sm font-semibold tabular-nums text-zinc-950">
                    {formatCompactUsdMinor(result.monthlyFxVolumeMinor)} / mo
                  </span>
                </div>
              </div>
              <div className="relative py-2">
                <SliderTrackFill value={inputs.fxSharePercent} min={0} max={75} />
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
              <div className="flex justify-between font-mono text-[11px] tabular-nums text-zinc-500">
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
              </div>
            </div>

            {/* Annual Recovery Readout Panel */}
            <div className="rounded-xl border border-zinc-200 bg-zinc-950 p-5 text-zinc-100">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    TOTAL ESTIMATED ANNUAL SAVINGS
                  </div>
                  <div className="mt-1 font-mono text-3xl font-semibold tracking-tight tabular-nums text-emerald-400 sm:text-4xl">
                    {formatMinorCurrency(result.totalAnnualSavingsMinor, "USD", {
                      includeDecimals: false,
                    })}
                  </div>
                </div>
                <div className="flex flex-col items-start gap-1 sm:items-end">
                  <span className="inline-flex items-center gap-1.5 rounded border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-emerald-300">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {roiFormatted} ROI
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-zinc-400">
                    Payback in ~{result.paybackDays.toString()} days
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="font-mono text-[10px] uppercase text-zinc-400">
                    Rate Overcharges Caught
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-zinc-100">
                    {formatMinorCurrency(result.rateOverchargesMinor, "USD", {
                      includeDecimals: false,
                    })}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] tabular-nums text-zinc-500">
                    1.18% contract rate-cap enforcement
                  </div>
                </div>

                <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="font-mono text-[10px] uppercase text-zinc-400">
                    Duplicate Invoices Prevented
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-zinc-100">
                    {formatMinorCurrency(result.duplicateInvoicesMinor, "USD", {
                      includeDecimals: false,
                    })}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] tabular-nums text-zinc-500">
                    0.44% + $16.50/inv automated match
                  </div>
                </div>

                <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="font-mono text-[10px] uppercase text-zinc-400">
                    FX Spread Savings
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-zinc-100">
                    {formatMinorCurrency(result.fxSpreadSavingsMinor, "USD", {
                      includeDecimals: false,
                    })}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] tabular-nums text-zinc-500">
                    42 bps on{" "}
                    {formatCompactUsdMinor(result.annualFxVolumeMinor)}/yr FX
                  </div>
                </div>

                <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-zinc-400">
                    <Clock className="h-3 w-3 text-emerald-400" />
                    Hours Saved on Close
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-400">
                    {Number(result.hoursSavedAnnually).toLocaleString("en-US")}{" "}
                    hrs / yr
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] tabular-nums text-zinc-500">
                    Automated 3-way coding &amp; audit prep
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Recommended SaaS Plan */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
                  RECOMMENDED SAAS PLAN
                </span>
                <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                  ANNUAL AP: {formatCompactUsdMinor(result.annualSpendMinor)}
                </span>
              </div>

              {SAAS_PLANS.map((plan) => {
                const isRecommended = plan.id === result.recommendedPlan.id;
                return (
                  <motion.div
                    key={plan.id}
                    layout
                    transition={{ type: "spring", stiffness: 320, damping: 30 }}
                    className={`rounded-xl border p-5 transition-all ${
                      isRecommended
                        ? "border-emerald-600 bg-white shadow-[0_12px_36px_rgba(16,185,129,0.12)]"
                        : "border-zinc-200 bg-white/70 opacity-65"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-semibold text-zinc-950">
                            {plan.name}
                          </h3>
                          {isRecommended && (
                            <span className="rounded border border-emerald-600/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                              Recommended
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-zinc-600">
                          {plan.tagline}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-lg font-semibold tabular-nums text-zinc-950">
                          {formatMinorCurrency(plan.monthlyFeeMinor, "USD", {
                            includeDecimals: false,
                          })}
                        </div>
                        <div className="font-mono text-[10px] text-zinc-500">
                          / month
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 font-mono text-[10px] tabular-nums text-zinc-600">
                      <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5">
                        {plan.spendCeilingLabel}
                      </span>
                      <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5">
                        {plan.invoiceCeilingLabel}
                      </span>
                    </div>

                    {isRecommended && (
                      <ul className="mt-4 space-y-1.5 border-t border-zinc-100 pt-3">
                        {plan.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-center gap-2 text-xs text-zinc-700"
                          >
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                );
              })}
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-600">
                  Net Capital Retained After Platform Fee
                </span>
                <span className="font-mono text-sm font-semibold tabular-nums text-emerald-700">
                  {formatMinorCurrency(result.netSavingsMinor, "USD", {
                    includeDecimals: false,
                  })}{" "}
                  / yr
                </span>
              </div>
              <Link
                href="/ap-reconciliation"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-3 text-xs font-semibold tracking-tight text-white transition-colors hover:bg-zinc-800"
              >
                Launch Demo Workspace With These Metrics
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
