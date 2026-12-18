"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { CURRENCY_ACCOUNTS, usdCompact, type CurrencyCode } from "./data";
import { SceneFrame } from "./SceneFrame";
import { Reveal, SectionHeading, SpotlightCard } from "./primitives";

const VaultSculpture3D = dynamic(
  () => import("./VaultSculpture3D").then((mod) => mod.VaultSculpture3D),
  { ssr: false, loading: () => <VaultFallback /> },
);

function VaultFallback() {
  return (
    <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
      <div className="relative size-[56%] rounded-full border-[6px] border-[#1E2530] shadow-[inset_0_0_40px_rgba(16,185,129,0.15)]">
        <div className="absolute inset-[18%] rounded-full border-4 border-[#334155]" />
        <div className="absolute inset-[42%] rounded-full bg-[#10B981] shadow-[0_0_60px_#10B981]" />
      </div>
    </div>
  );
}

function formatBalance(amount: number, code: CurrencyCode, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function VaultShowcase() {
  const [activeCode, setActiveCode] = useState<CurrencyCode>("USD");
  const account = CURRENCY_ACCOUNTS.find((entry) => entry.code === activeCode) ?? CURRENCY_ACCOUNTS[0];
  const totalUsd = CURRENCY_ACCOUNTS.reduce((sum, entry) => sum + entry.balance * entry.usdRate, 0);
  const share = (account.balance * account.usdRate) / totalUsd;
  const positive = account.change24h >= 0;

  return (
    <section id="treasury" aria-labelledby="treasury-title" className="relative scroll-mt-20 py-24 md:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_45%_at_30%_50%,rgba(16,185,129,0.07),transparent_70%)]" />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          id="treasury-title"
          eyebrow="Multi-currency treasury"
          title="Every currency. One vault."
          description="Hold, convert, and deploy cash across currencies with live balances and policy-grade control."
        />

        <div className="mt-14 grid items-center gap-10 lg:grid-cols-[1.15fr_1fr]">
          <Reveal className="relative">
            <SceneFrame
              label={`Sculpted treasury vault focused on the ${account.name} account`}
              className="aspect-square w-full"
              fallback={<VaultFallback />}
            >
              {({ active, reducedMotion }) => (
                <VaultSculpture3D active={active} reducedMotion={reducedMotion} activeCurrency={activeCode} />
              )}
            </SceneFrame>
          </Reveal>

          <Reveal delay={0.1} className="flex flex-col gap-5">
            <div role="tablist" aria-label="Currency accounts" className="grid grid-cols-4 gap-1 rounded-full border border-white/10 bg-[#0C0F16]/80 p-1">
              {CURRENCY_ACCOUNTS.map((entry) => {
                const isActive = entry.code === activeCode;
                return (
                  <button
                    key={entry.code}
                    type="button"
                    role="tab"
                    id={`vault-tab-${entry.code}`}
                    aria-selected={isActive}
                    aria-controls="vault-panel"
                    onClick={() => setActiveCode(entry.code)}
                    className="relative rounded-full px-3 py-2 font-mono text-sm tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
                  >
                    {isActive && (
                      <motion.span
                        layoutId="vault-tab-indicator"
                        className="absolute inset-0 rounded-full bg-[#F8FAFC]"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className={`relative ${isActive ? "text-[#050608]" : "text-[#94A3B8] hover:text-[#F8FAFC]"}`}>{entry.code}</span>
                  </button>
                );
              })}
            </div>

            <SpotlightCard glow="emerald" className="p-6 md:p-8">
              <div id="vault-panel" role="tabpanel" aria-labelledby={`vault-tab-${account.code}`} aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={account.code}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="flex flex-col gap-6"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-[#94A3B8]">{account.name} operating balance</span>
                        <span className="font-mono text-3xl font-medium tabular-nums tracking-tight text-[#F8FAFC] md:text-4xl">
                          {formatBalance(account.balance, account.code, account.locale)}
                        </span>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 font-mono text-xs tabular-nums ${
                          positive ? "bg-[#10B981]/10 text-[#6EE7B7]" : "bg-[#94A3B8]/10 text-[#CBD5E1]"
                        }`}
                      >
                        {positive ? <ArrowUpRight aria-hidden="true" className="size-3" /> : <ArrowDownRight aria-hidden="true" className="size-3" />}
                        {positive ? "+" : ""}
                        {account.change24h.toFixed(1)}%
                        <span className="sr-only"> in the last 24 hours</span>
                      </span>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between text-xs text-[#94A3B8]">
                        <span>Share of global treasury</span>
                        <span className="font-mono tabular-nums text-[#F8FAFC]">{(share * 100).toFixed(1)}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-[#06B6D4] to-[#10B981]"
                          initial={false}
                          animate={{ width: `${Math.max(share * 100, 2)}%` }}
                          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </div>
                    </div>

                    <dl className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
                      <div className="flex flex-col gap-1">
                        <dt className="text-xs text-[#94A3B8]">USD equivalent</dt>
                        <dd className="font-mono text-sm tabular-nums text-[#F8FAFC]">{usdCompact.format(account.balance * account.usdRate)}</dd>
                      </div>
                      <div className="flex flex-col gap-1">
                        <dt className="text-xs text-[#94A3B8]">Accounts</dt>
                        <dd className="font-mono text-sm tabular-nums text-[#F8FAFC]">{account.accounts}</dd>
                      </div>
                      <div className="flex flex-col gap-1">
                        <dt className="text-xs text-[#94A3B8]">Status</dt>
                        <dd className="inline-flex items-center gap-1.5 text-sm text-[#6EE7B7]">
                          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#10B981]" />
                          Reconciled
                        </dd>
                      </div>
                    </dl>
                  </motion.div>
                </AnimatePresence>
              </div>
            </SpotlightCard>

            <p className="text-sm leading-relaxed text-[#94A3B8]">
              Global position:{" "}
              <span className="font-mono tabular-nums text-[#F8FAFC]">{usdCompact.format(totalUsd)}</span> across{" "}
              <span className="font-mono tabular-nums text-[#F8FAFC]">{CURRENCY_ACCOUNTS.length}</span> currencies.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
