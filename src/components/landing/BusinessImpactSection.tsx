"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileWarning,
  Globe2,
  Lock,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { usePrefersReducedMotion } from "./SmoothScrollProvider";
import { formatMinorCurrency, INDUSTRY_USE_CASES } from "./types";

gsap.registerPlugin(ScrollTrigger);

export function BusinessImpactSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Interactive Pillar 1 state: Before vs After
  const [matchingMode, setMatchingMode] = useState<"before" | "after">("after");
  // Interactive Pillar 2 state: Bank Wire vs Vanguard Rail
  const [fxRailMode, setFxRailMode] = useState<"bank" | "vanguard">("vanguard");
  // Interactive Pillar 3 state: Audit Verification
  const [auditVerified, setAuditVerified] = useState<boolean>(true);
  // Industry Use-Case Switcher
  const [activeIndustryId, setActiveIndustryId] = useState<
    "logistics" | "wholesale" | "saas" | "holding"
  >("logistics");

  useGSAP(
    () => {
      if (prefersReducedMotion) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-impact-card]");
      if (cards.length === 0) return;

      gsap.fromTo(
        cards,
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            once: true,
          },
        },
      );
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] },
  );

  const activeIndustry =
    INDUSTRY_USE_CASES.find((item) => item.id === activeIndustryId) ??
    INDUSTRY_USE_CASES[0];

  const poApprovedMinor = 4_800_000n; // $48,000.00
  const billedInvoiceMinor = 6_220_000n; // $62,200.00
  const varianceMinor = billedInvoiceMinor - poApprovedMinor; // $14,200.00

  return (
    <section
      id="how-it-helps"
      ref={sectionRef}
      className="relative scroll-mt-16 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div
          style={{ borderColor: "var(--vg-border)" }}
          className="flex flex-col justify-between gap-6 border-b pb-10 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <div
              style={{
                backgroundColor: "var(--vg-badge-bg)",
                color: "var(--vg-badge-fg)",
                borderColor: "var(--vg-border)",
              }}
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-widest"
            >
              <Sparkles className="h-3.5 w-3.5" />
              HOW VANGUARD HELPS BUSINESSES &amp; CFOS
            </div>
            <h2
              style={{ color: "var(--vg-fg)" }}
              className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[2.65rem] lg:leading-[1.1]"
            >
              Turn payables leakage and month-end chaos into deterministic
              control.
            </h2>
          </div>
          <p
            style={{ color: "var(--vg-muted)" }}
            className="max-w-md text-base leading-relaxed"
          >
            Every dollar leaving your treasury passes through automated 3-way
            verification, live FX spread routing, and a cryptographically
            balanced ledger.
          </p>
        </div>

        {/* 3 Interactive Before vs After Pillars */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Pillar 1: 3-Way AP Matching */}
          <article
            data-impact-card
            className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  PILLAR 01 · 3-WAY AP MATCHING
                </span>
                <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-amber-700">
                  -$14,200.00 CAUGHT
                </span>
              </div>
              <h3 className="mt-4 text-xl font-semibold tracking-tight text-zinc-950">
                Stop Vendor Overcharges &amp; Duplicate Billing
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Cross-check vendor MSA rate caps, PO quantities, and incoming
                invoices automatically before payout approval.
              </p>

              {/* Interactive Before / After Toggle */}
              <div className="mt-5 grid grid-cols-2 rounded-lg border border-zinc-200 bg-zinc-100 p-1">
                <button
                  type="button"
                  onClick={() => setMatchingMode("before")}
                  className={`rounded-md py-1.5 font-mono text-[11px] font-medium transition-all ${
                    matchingMode === "before"
                      ? "bg-white text-zinc-950 shadow-sm"
                      : "text-zinc-500 hover:text-zinc-800"
                  }`}
                >
                  Before: Spreadsheets
                </button>
                <button
                  type="button"
                  onClick={() => setMatchingMode("after")}
                  className={`rounded-md py-1.5 font-mono text-[11px] font-medium transition-all ${
                    matchingMode === "after"
                      ? "bg-zinc-950 text-white shadow-sm"
                      : "text-zinc-500 hover:text-zinc-800"
                  }`}
                >
                  After: Vanguard OS
                </button>
              </div>
            </div>

            <div className="mt-5 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
              {matchingMode === "before" ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-zinc-500">
                      INV-ACME-0084
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-rose-600">
                      <XCircle className="h-3.5 w-3.5" />
                      UNCHECKED OVERBILL
                    </span>
                  </div>
                  <div className="space-y-1.5 font-mono text-xs tabular-nums">
                    <div className="flex justify-between text-zinc-600">
                      <span>PO-2026-0042 Approved:</span>
                      <span>{formatMinorCurrency(poApprovedMinor, "USD")}</span>
                    </div>
                    <div className="flex justify-between text-rose-700">
                      <span>Wire Paid Manually:</span>
                      <span>
                        {formatMinorCurrency(billedInvoiceMinor, "USD")}
                      </span>
                    </div>
                  </div>
                  <div className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                    <span className="font-semibold">Silent Leakage:</span>{" "}
                    <span className="font-mono tabular-nums">
                      {formatMinorCurrency(varianceMinor, "USD")}
                    </span>{" "}
                    uncontracted rate hike paid without review.
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-zinc-700">
                      INV-ACME-0084
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-amber-500/30 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
                      <AlertTriangle className="h-3 w-3" />
                      FLAGGED · RATE CAP
                    </span>
                  </div>
                  <div className="space-y-1.5 font-mono text-xs tabular-nums">
                    <div className="flex justify-between text-zinc-600">
                      <span>MSA Rate Cap / PO:</span>
                      <span>{formatMinorCurrency(poApprovedMinor, "USD")}</span>
                    </div>
                    <div className="flex justify-between text-zinc-950">
                      <span>Invoice Billed:</span>
                      <span>
                        {formatMinorCurrency(billedInvoiceMinor, "USD")}
                      </span>
                    </div>
                    <div className="flex justify-between font-semibold text-amber-700">
                      <span>Variance Blocked:</span>
                      <span>
                        {formatMinorCurrency(varianceMinor, "USD", {
                          showPlus: true,
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                    <FileWarning className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>
                      Payout frozen · Duplicate{" "}
                      <code className="font-mono text-[11px]">
                        idempotencyKey
                      </code>{" "}
                      guarded.
                    </span>
                  </div>
                </div>
              )}
            </div>
          </article>

          {/* Pillar 2: Multi-Currency Treasury */}
          <article
            data-impact-card
            className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  PILLAR 02 · MULTI-CURRENCY TREASURY
                </span>
                <span className="rounded border border-emerald-600/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-emerald-700">
                  133 BPS SAVED
                </span>
              </div>
              <h3 className="mt-4 text-xl font-semibold tracking-tight text-zinc-950">
                Kill Blind FX Spreads &amp; Idle Cash
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Operate unified treasury accounts across USD, EUR, GBP, and PKR
                with institutional FX execution and automated cash visibility.
              </p>

              {/* FX Rail Toggle */}
              <div className="mt-5 grid grid-cols-2 rounded-lg border border-zinc-200 bg-zinc-100 p-1">
                <button
                  type="button"
                  onClick={() => setFxRailMode("bank")}
                  className={`rounded-md py-1.5 font-mono text-[11px] font-medium transition-all ${
                    fxRailMode === "bank"
                      ? "bg-white text-zinc-950 shadow-sm"
                      : "text-zinc-500 hover:text-zinc-800"
                  }`}
                >
                  Legacy Bank (145 bps)
                </button>
                <button
                  type="button"
                  onClick={() => setFxRailMode("vanguard")}
                  className={`rounded-md py-1.5 font-mono text-[11px] font-medium transition-all ${
                    fxRailMode === "vanguard"
                      ? "bg-zinc-950 text-white shadow-sm"
                      : "text-zinc-500 hover:text-zinc-800"
                  }`}
                >
                  Vanguard (12 bps)
                </button>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
              {[
                {
                  currency: "USD" as const,
                  balance: 148_250_000n,
                  rate: "1.0000",
                },
                {
                  currency: "EUR" as const,
                  balance: 64_020_000n,
                  rate: fxRailMode === "vanguard" ? "1.0842" : "1.0998",
                },
                {
                  currency: "GBP" as const,
                  balance: 31_890_000n,
                  rate: fxRailMode === "vanguard" ? "1.2715" : "1.2899",
                },
                {
                  currency: "PKR" as const,
                  balance: 2_450_000_000n,
                  rate: fxRailMode === "vanguard" ? "278.40" : "282.45",
                },
              ].map((acct) => (
                <div
                  key={acct.currency}
                  className="flex items-center justify-between rounded border border-zinc-200/80 bg-white px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <Globe2 className="h-3.5 w-3.5 text-zinc-400" />
                    <span className="font-mono text-xs font-semibold text-zinc-900">
                      {acct.currency}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                      @ {acct.rate}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums text-zinc-950">
                    {formatMinorCurrency(acct.balance, acct.currency)}
                  </span>
                </div>
              ))}

              <div
                className={`flex items-center justify-between rounded border px-3 py-2 font-mono text-xs tabular-nums ${
                  fxRailMode === "vanguard"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-rose-200 bg-rose-50 text-rose-900"
                }`}
              >
                <span>Annual FX Cost ($10M vol):</span>
                <span className="font-semibold">
                  {fxRailMode === "vanguard" ? "$12,000 / yr" : "$145,000 / yr"}
                </span>
              </div>
            </div>
          </article>

          {/* Pillar 3: Zero-Trust Double-Entry Ledger */}
          <article
            data-impact-card
            className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  PILLAR 03 · DOUBLE-ENTRY LEDGER
                </span>
                <span className="rounded border border-emerald-600/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-emerald-700">
                  SHA-256 VALID ✓
                </span>
              </div>
              <h3 className="mt-4 text-xl font-semibold tracking-tight text-zinc-950">
                Pass Audits in Minutes, Not Months
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Every settlement writes balanced BigInt debit/credit lines inside
                one atomic transaction linked to an immutable SHA-256 hash
                chain.
              </p>

              <div className="mt-5 flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-100 px-3 py-2">
                <span className="font-mono text-[11px] font-medium text-zinc-700">
                  Cryptographic Audit Proof
                </span>
                <button
                  type="button"
                  onClick={() => setAuditVerified((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded bg-zinc-950 px-2.5 py-1 font-mono text-[10px] font-semibold text-white transition-colors hover:bg-zinc-800"
                >
                  <ShieldCheck className="h-3 w-3 text-emerald-400" />
                  {auditVerified ? "Re-Verify Hash" : "Verify Now"}
                </button>
              </div>
            </div>

            <div className="mt-5 space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
              <div className="overflow-hidden rounded border border-zinc-200 bg-white">
                <div className="grid grid-cols-12 border-b border-zinc-200 bg-zinc-50 px-3 py-1.5 font-mono text-[10px] uppercase text-zinc-500">
                  <span className="col-span-6">Account</span>
                  <span className="col-span-3 text-right">Debit</span>
                  <span className="col-span-3 text-right">Credit</span>
                </div>
                <div className="divide-y divide-zinc-100 font-mono text-[11px] tabular-nums">
                  <div className="grid grid-cols-12 px-3 py-2">
                    <span className="col-span-6 text-zinc-800">
                      5000 Freight
                    </span>
                    <span className="col-span-3 text-right font-medium text-zinc-950">
                      $48,000.00
                    </span>
                    <span className="col-span-3 text-right text-zinc-400">
                      —
                    </span>
                  </div>
                  <div className="grid grid-cols-12 px-3 py-2">
                    <span className="col-span-6 text-zinc-800">2000 AP USD</span>
                    <span className="col-span-3 text-right text-zinc-400">
                      —
                    </span>
                    <span className="col-span-3 text-right font-medium text-zinc-950">
                      $48,000.00
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded border border-zinc-200 bg-white p-3 font-mono text-[11px] tabular-nums">
                <div className="flex items-center justify-between text-zinc-500">
                  <span>SEQ #1044 · LEDGER.POST</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {auditVerified ? "Valid ✓" : "Checking..."}
                  </span>
                </div>
                <div className="mt-1.5 truncate text-zinc-500">
                  prev:{" "}
                  <span className="text-zinc-700">91b7e503...44c8d19e</span>
                </div>
                <div className="truncate text-zinc-500">
                  curr:{" "}
                  <span className="font-semibold text-emerald-700">
                    c60e2a8f...19d07b53
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-zinc-600">
                <span className="inline-flex items-center gap-1">
                  <Lock className="h-3 w-3 text-emerald-600" />
                  BigInt Minor Units
                </span>
                <span className="font-semibold text-emerald-700">
                  SUM(DR) === SUM(CR)
                </span>
              </div>
            </div>
          </article>
        </div>

        {/* Industry Use-Case Switcher */}
        <div className="mt-16 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 lg:flex-row lg:items-center">
            <div className="flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-zinc-800" />
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  INDUSTRY PLAYBOOKS
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-zinc-950">
                  Built for complex, multi-corridor finance teams
                </h3>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Industry use cases"
              className="flex flex-wrap gap-2"
            >
              {INDUSTRY_USE_CASES.map((useCase) => {
                const isActive = useCase.id === activeIndustry.id;
                return (
                  <button
                    key={useCase.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndustryId(useCase.id)}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-all ${
                      isActive
                        ? "border-zinc-950 bg-zinc-950 text-white shadow-sm"
                        : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:text-zinc-950"
                    }`}
                  >
                    {useCase.label}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndustry.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
            >
              <div className="lg:col-span-6">
                <h4 className="text-2xl font-semibold tracking-tight text-zinc-950">
                  {activeIndustry.headline}
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                  {activeIndustry.summary}
                </p>
                <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>{activeIndustry.workflowHighlight}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-6">
                {activeIndustry.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-zinc-200 bg-zinc-50 p-4"
                  >
                    <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      {metric.label}
                    </div>
                    <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-zinc-950">
                      {metric.value}
                    </div>
                    <div className="mt-1 text-xs text-zinc-600">
                      {metric.detail}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
