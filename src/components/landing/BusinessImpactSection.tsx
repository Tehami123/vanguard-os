"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
import { GlowCard } from "./GlowCard";
import { usePrefersReducedMotion } from "./SmoothScrollProvider";
import {
  formatMinorCurrency,
  INDUSTRY_USE_CASES,
  type NavThemeMode,
} from "./types";

interface BusinessImpactSectionProps {
  themeMode?: NavThemeMode;
}

export function BusinessImpactSection({
  themeMode = "light",
}: BusinessImpactSectionProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isLight = themeMode === "light";

  // Interactive Pillar 1: Before vs After
  const [matchingMode, setMatchingMode] = useState<"before" | "after">("after");
  // Interactive Pillar 2: Bank Wire vs Vanguard Rail
  const [fxRailMode, setFxRailMode] = useState<"bank" | "vanguard">("vanguard");
  // Interactive Pillar 3: Audit Readiness verification
  const [auditVerified, setAuditVerified] = useState<boolean>(true);
  // Industry Use-Case Switcher
  const [activeIndustryId, setActiveIndustryId] = useState<
    "logistics" | "wholesale" | "saas" | "holding"
  >("logistics");

  const activeIndustry =
    INDUSTRY_USE_CASES.find((item) => item.id === activeIndustryId) ??
    INDUSTRY_USE_CASES[0];

  const poApprovedMinor = 4_800_000n; // $48,000.00
  const billedInvoiceMinor = 6_220_000n; // $62,200.00
  const varianceMinor = billedInvoiceMinor - poApprovedMinor; // $14,200.00

  const cardSurfaceStyle: React.CSSProperties = {
    backgroundColor: "var(--vg-card-bg)",
    borderColor: "var(--vg-border)",
    color: "var(--vg-fg)",
  };

  const cardShadowClass = isLight
    ? "shadow-[0_12px_36px_rgba(15,23,42,0.06)]"
    : "shadow-[0_18px_48px_rgba(0,0,0,0.45)]";

  const subSurfaceStyle: React.CSSProperties = {
    backgroundColor: "var(--vg-card-subtle)",
    borderColor: "var(--vg-border)",
  };

  const innerSurfaceStyle: React.CSSProperties = {
    backgroundColor: "var(--vg-card-bg)",
    borderColor: "var(--vg-border)",
  };

  const mutedText = isLight ? "text-[#475569]" : "text-[#94A3B8]";

  return (
    <section
      id="how-it-helps"
      className="relative scroll-mt-16 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          style={{ borderColor: "var(--vg-border)" }}
          className="flex flex-col justify-between gap-6 border-b pb-8 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-widest transition-colors duration-300 ${
                isLight
                  ? "border-emerald-600/25 bg-emerald-500/10 text-emerald-700"
                  : "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              WORKFLOWS &amp; IMPACT
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Stop billing errors and idle cash drain.
            </h2>
          </div>
          <p
            style={{ color: "var(--vg-muted)" }}
            className="max-w-md text-sm leading-relaxed"
          >
            Protect margins with automated invoice matching, transparent FX
            rates, and audit-ready financial records.
          </p>
        </motion.div>

        {/* 3 Interactive Pointer-Glow Pillars */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Pillar 1: Contract Rate Protection */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.4, delay: 0.04, ease: "easeOut" }}
            className="h-full"
          >
            <GlowCard
              as="article"
              themeMode={themeMode}
              accent="amber"
              spotlightRadius={360}
              style={cardSurfaceStyle}
              className={`h-full rounded-2xl border p-6 ${cardShadowClass}`}
              contentClassName="flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[10px] uppercase tracking-wider ${mutedText}`}
                  >
                    01 · RATE PROTECTION
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums transition-colors duration-300 ${
                      isLight
                        ? "border-amber-500/30 bg-amber-500/10 text-amber-800"
                        : "border-amber-500/35 bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    -$14,200.00 CAUGHT
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">
                  Contract Rate Protection
                </h3>
                <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>
                  Match invoices against contracts and purchase orders to block
                  overcharges and duplicate bills automatically.
                </p>

                {/* Before / After Toggle */}
                <div
                  style={{ borderColor: "var(--vg-border)" }}
                  className={`mt-5 grid grid-cols-2 rounded-lg border p-1 ${
                    isLight ? "bg-slate-100" : "bg-[#06070A]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setMatchingMode("before")}
                    className={`rounded-md py-1.5 font-mono text-[11px] font-medium transition-all ${
                      matchingMode === "before"
                        ? isLight
                          ? "bg-white text-[#090D16] shadow-sm"
                          : "bg-[#1A202C] text-white shadow-sm"
                        : mutedText
                    }`}
                  >
                    Manual Review
                  </button>
                  <button
                    type="button"
                    onClick={() => setMatchingMode("after")}
                    className={`rounded-md py-1.5 font-mono text-[11px] font-medium transition-all ${
                      matchingMode === "after"
                        ? isLight
                          ? "bg-[#090D16] text-white shadow-sm"
                          : "bg-[#F8FAFC] text-[#06070A] shadow-sm"
                        : mutedText
                    }`}
                  >
                    Vanguard Match
                  </button>
                </div>
              </div>

              <div
                style={subSurfaceStyle}
                className="mt-5 rounded-xl border p-4"
              >
                {matchingMode === "before" ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-mono ${mutedText}`}>INV-0084</span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[11px] font-medium ${
                          isLight ? "text-rose-600" : "text-rose-400"
                        }`}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        UNCHECKED OVERBILL
                      </span>
                    </div>
                    <div className="space-y-1.5 font-mono text-xs tabular-nums">
                      <div className={`flex justify-between ${mutedText}`}>
                        <span>PO Approved:</span>
                        <span>
                          {formatMinorCurrency(poApprovedMinor, "USD")}
                        </span>
                      </div>
                      <div
                        className={`flex justify-between ${
                          isLight ? "text-rose-700" : "text-rose-300"
                        }`}
                      >
                        <span>Wire Sent:</span>
                        <span>
                          {formatMinorCurrency(billedInvoiceMinor, "USD")}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`rounded border px-3 py-2 text-xs ${
                        isLight
                          ? "border-rose-200 bg-rose-50 text-rose-800"
                          : "border-rose-500/25 bg-rose-500/10 text-rose-200"
                      }`}
                    >
                      <span className="font-semibold">Leakage:</span>{" "}
                      <span className="font-mono tabular-nums">
                        {formatMinorCurrency(varianceMinor, "USD")}
                      </span>{" "}
                      overcharge paid without review.
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-medium">INV-0084</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          isLight
                            ? "border-amber-500/30 bg-amber-500/15 text-amber-800"
                            : "border-amber-500/35 bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        <AlertTriangle className="h-3 w-3" />
                        HELD · RATE CAP
                      </span>
                    </div>
                    <div className="space-y-1.5 font-mono text-xs tabular-nums">
                      <div className={`flex justify-between ${mutedText}`}>
                        <span>Contract Limit:</span>
                        <span>
                          {formatMinorCurrency(poApprovedMinor, "USD")}
                        </span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span>Billed Amount:</span>
                        <span>
                          {formatMinorCurrency(billedInvoiceMinor, "USD")}
                        </span>
                      </div>
                      <div
                        className={`flex justify-between font-semibold ${
                          isLight ? "text-amber-700" : "text-amber-400"
                        }`}
                      >
                        <span>Variance Held:</span>
                        <span>
                          {formatMinorCurrency(varianceMinor, "USD", {
                            showPlus: true,
                          })}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`flex items-center gap-1.5 rounded border px-3 py-2 text-xs ${
                        isLight
                          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                          : "border-emerald-500/25 bg-emerald-500/10 text-emerald-200"
                      }`}
                    >
                      <FileWarning
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isLight ? "text-emerald-700" : "text-emerald-400"
                        }`}
                      />
                      <span>Payout paused &amp; duplicate bills blocked.</span>
                    </div>
                  </div>
                )}
              </div>
            </GlowCard>
          </motion.div>

          {/* Pillar 2: Multi-Currency Accounts */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
            className="h-full"
          >
            <GlowCard
              as="article"
              themeMode={themeMode}
              accent="emerald"
              spotlightRadius={360}
              style={cardSurfaceStyle}
              className={`h-full rounded-2xl border p-6 ${cardShadowClass}`}
              contentClassName="flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[10px] uppercase tracking-wider ${mutedText}`}
                  >
                    02 · GLOBAL TREASURY
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums transition-colors duration-300 ${
                      isLight
                        ? "border-emerald-600/25 bg-emerald-500/10 text-emerald-700"
                        : "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                    }`}
                  >
                    133 BPS SAVED
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">
                  Multi-Currency Accounts
                </h3>
                <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>
                  Hold and settle USD, EUR, GBP, and PKR with transparent FX
                  spreads and live runway tracking.
                </p>

                {/* FX Rail Toggle */}
                <div
                  style={{ borderColor: "var(--vg-border)" }}
                  className={`mt-5 grid grid-cols-2 rounded-lg border p-1 ${
                    isLight ? "bg-slate-100" : "bg-[#06070A]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setFxRailMode("bank")}
                    className={`rounded-md py-1.5 font-mono text-[11px] font-medium transition-all ${
                      fxRailMode === "bank"
                        ? isLight
                          ? "bg-white text-[#090D16] shadow-sm"
                          : "bg-[#1A202C] text-white shadow-sm"
                        : mutedText
                    }`}
                  >
                    Bank Wire (145 bps)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFxRailMode("vanguard")}
                    className={`rounded-md py-1.5 font-mono text-[11px] font-medium transition-all ${
                      fxRailMode === "vanguard"
                        ? isLight
                          ? "bg-[#090D16] text-white shadow-sm"
                          : "bg-[#F8FAFC] text-[#06070A] shadow-sm"
                        : mutedText
                    }`}
                  >
                    Vanguard (12 bps)
                  </button>
                </div>
              </div>

              <div
                style={subSurfaceStyle}
                className="mt-5 space-y-2 rounded-xl border p-4"
              >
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
                    style={innerSurfaceStyle}
                    className="flex items-center justify-between rounded-lg border px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <Globe2 className={`h-3.5 w-3.5 ${mutedText}`} />
                      <span className="font-mono text-xs font-semibold">
                        {acct.currency}
                      </span>
                      <span
                        className={`font-mono text-[11px] tabular-nums ${mutedText}`}
                      >
                        @ {acct.rate}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums">
                      {formatMinorCurrency(acct.balance, acct.currency)}
                    </span>
                  </div>
                ))}

                <div
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-xs tabular-nums ${
                    fxRailMode === "vanguard"
                      ? isLight
                        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-emerald-500/25 bg-emerald-500/10 text-emerald-200"
                      : isLight
                        ? "border-rose-200 bg-rose-50 text-rose-900"
                        : "border-rose-500/25 bg-rose-500/10 text-rose-200"
                  }`}
                >
                  <span>Annual FX Cost ($10M vol):</span>
                  <span className="font-semibold">
                    {fxRailMode === "vanguard"
                      ? "$12,000 / yr"
                      : "$145,000 / yr"}
                  </span>
                </div>
              </div>
            </GlowCard>
          </motion.div>

          {/* Pillar 3: Instant Audit Readiness */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.4, delay: 0.16, ease: "easeOut" }}
            className="h-full"
          >
            <GlowCard
              as="article"
              themeMode={themeMode}
              accent="indigo"
              spotlightRadius={360}
              style={cardSurfaceStyle}
              className={`h-full rounded-2xl border p-6 ${cardShadowClass}`}
              contentClassName="flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[10px] uppercase tracking-wider ${mutedText}`}
                  >
                    03 · AUDIT READINESS
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums transition-colors duration-300 ${
                      isLight
                        ? "border-emerald-600/25 bg-emerald-500/10 text-emerald-700"
                        : "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                    }`}
                  >
                    AUDIT READY ✓
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">
                  Instant Audit Readiness
                </h3>
                <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>
                  Generate balanced accounting entries and tamper-evident audit
                  records automatically on every approved payout.
                </p>

                <div
                  style={{ borderColor: "var(--vg-border)" }}
                  className={`mt-5 flex items-center justify-between rounded-lg border px-3 py-2 ${
                    isLight ? "bg-slate-100" : "bg-[#06070A]"
                  }`}
                >
                  <span className="font-mono text-[11px] font-medium">
                    Approval &amp; Ledger Check
                  </span>
                  <button
                    type="button"
                    onClick={() => setAuditVerified((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-[10px] font-semibold transition-colors ${
                      isLight
                        ? "bg-[#090D16] text-white hover:bg-slate-800"
                        : "bg-[#F8FAFC] text-[#06070A] hover:bg-white"
                    }`}
                  >
                    <ShieldCheck className="h-3 w-3 text-emerald-500" />
                    {auditVerified ? "Verified ✓" : "Run Check"}
                  </button>
                </div>
              </div>

              <div
                style={subSurfaceStyle}
                className="mt-5 space-y-3 rounded-xl border p-4"
              >
                <div
                  style={innerSurfaceStyle}
                  className="overflow-hidden rounded-lg border"
                >
                  <div
                    style={{ borderColor: "var(--vg-border)" }}
                    className={`grid grid-cols-12 border-b px-3 py-1.5 font-mono text-[10px] uppercase ${
                      isLight
                        ? "bg-slate-50 text-[#475569]"
                        : "bg-[#06070A] text-[#94A3B8]"
                    }`}
                  >
                    <span className="col-span-6">Ledger Account</span>
                    <span className="col-span-3 text-right">Debit</span>
                    <span className="col-span-3 text-right">Credit</span>
                  </div>
                  <div
                    className={`divide-y font-mono text-[11px] tabular-nums ${
                      isLight ? "divide-slate-100" : "divide-white/[0.06]"
                    }`}
                  >
                    <div className="grid grid-cols-12 px-3 py-2">
                      <span className="col-span-6">Freight Expense</span>
                      <span className="col-span-3 text-right font-medium">
                        $48,000.00
                      </span>
                      <span className={`col-span-3 text-right ${mutedText}`}>
                        —
                      </span>
                    </div>
                    <div className="grid grid-cols-12 px-3 py-2">
                      <span className="col-span-6">Accounts Payable</span>
                      <span className={`col-span-3 text-right ${mutedText}`}>
                        —
                      </span>
                      <span className="col-span-3 text-right font-medium">
                        $48,000.00
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  style={innerSurfaceStyle}
                  className="rounded-lg border p-3 font-mono text-[11px] tabular-nums"
                >
                  <div className={`flex items-center justify-between ${mutedText}`}>
                    <span>PAYOUT APPROVAL · RECORDED</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isLight ? "text-emerald-700" : "text-emerald-400"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {auditVerified ? "Complete ✓" : "Pending"}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px]">
                    <span className={mutedText}>Dual Approvals:</span>
                    <span className="font-medium">2 of 2 Signed</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px]">
                    <span className={mutedText}>Trial Balance Drift:</span>
                    <span
                      className={`font-semibold ${
                        isLight ? "text-emerald-700" : "text-emerald-400"
                      }`}
                    >
                      $0.00
                    </span>
                  </div>
                </div>

                <div
                  className={`flex items-center justify-between font-mono text-[11px] tabular-nums ${mutedText}`}
                >
                  <span className="inline-flex items-center gap-1">
                    <Lock className="h-3 w-3 text-emerald-500" />
                    Exact-Cent Accounting
                  </span>
                  <span
                    className={`font-semibold ${
                      isLight ? "text-emerald-700" : "text-emerald-400"
                    }`}
                  >
                    Balanced Entry
                  </span>
                </div>
              </div>
            </GlowCard>
          </motion.div>
        </div>

        {/* Industry Playbooks Switcher */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mt-12"
        >
          <GlowCard
            themeMode={themeMode}
            accent="emerald"
            spotlightRadius={480}
            elevateOnHover={false}
            style={cardSurfaceStyle}
            className={`rounded-2xl border p-6 sm:p-8 ${cardShadowClass}`}
          >
            <div
              style={{ borderColor: "var(--vg-border)" }}
              className="flex flex-col justify-between gap-4 border-b pb-6 lg:flex-row lg:items-center"
            >
              <div className="flex items-center gap-2.5">
                <Building2 className="h-5 w-5 text-emerald-500" />
                <div>
                  <div
                    className={`font-mono text-[10px] uppercase tracking-wider ${mutedText}`}
                  >
                    INDUSTRY PLAYBOOKS
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight">
                    Built for multi-corridor finance teams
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
                          ? isLight
                            ? "border-[#090D16] bg-[#090D16] text-white shadow-sm"
                            : "border-[#F8FAFC] bg-[#F8FAFC] text-[#06070A] shadow-sm"
                          : isLight
                            ? "border-slate-200 bg-slate-50 text-[#475569] hover:border-slate-300 hover:text-[#090D16]"
                            : "border-white/10 bg-[#06070A] text-[#94A3B8] hover:border-white/25 hover:text-[#F8FAFC]"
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
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
              >
                <div className="lg:col-span-6">
                  <h4 className="text-2xl font-semibold tracking-tight">
                    {activeIndustry.headline}
                  </h4>
                  <p className={`mt-2.5 text-sm leading-relaxed ${mutedText}`}>
                    {activeIndustry.summary}
                  </p>
                  <div
                    className={`mt-5 flex items-start gap-2.5 rounded-lg border p-3.5 text-xs ${
                      isLight
                        ? "border-emerald-200 bg-emerald-50/80 text-emerald-950"
                        : "border-emerald-500/25 bg-emerald-500/10 text-emerald-200"
                    }`}
                  >
                    <ArrowRight
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isLight ? "text-emerald-700" : "text-emerald-400"
                      }`}
                    />
                    <span>{activeIndustry.workflowHighlight}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-6">
                  {activeIndustry.metrics.map((metric) => (
                    <GlowCard
                      key={metric.label}
                      themeMode={themeMode}
                      accent="emerald"
                      spotlightRadius={200}
                      style={subSurfaceStyle}
                      className="rounded-xl border p-4"
                    >
                      <div
                        className={`font-mono text-[10px] uppercase tracking-wider ${mutedText}`}
                      >
                        {metric.label}
                      </div>
                      <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                        {metric.value}
                      </div>
                      <div className={`mt-1 text-xs ${mutedText}`}>
                        {metric.detail}
                      </div>
                    </GlowCard>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </GlowCard>
        </motion.div>
      </div>
    </section>
  );
}
