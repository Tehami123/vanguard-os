"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ban, Check, CircleAlert, X } from "lucide-react";
import { INVOICE_PREVIEWS, usdWhole, type MatchStatus } from "./data";
import { Reveal, SectionHeading, SpotlightCard } from "./primitives";

const STATUS_STYLES: Record<MatchStatus, { label: string; tone: string; dot: string }> = {
  flagged: { label: "Variance flagged", tone: "border-amber-300/30 bg-amber-300/10 text-amber-200", dot: "bg-amber-300" },
  matched: { label: "Matched", tone: "border-[#10B981]/30 bg-[#10B981]/10 text-[#6EE7B7]", dot: "bg-[#10B981]" },
  blocked: { label: "Duplicate blocked", tone: "border-rose-300/30 bg-rose-400/10 text-rose-200", dot: "bg-rose-400" },
};

function StatusIcon({ status }: { status: MatchStatus }) {
  if (status === "matched") return <Check aria-hidden="true" className="size-4" />;
  if (status === "blocked") return <Ban aria-hidden="true" className="size-4" />;
  return <CircleAlert aria-hidden="true" className="size-4" />;
}

export function ReconciliationPreview() {
  const [activeId, setActiveId] = useState(INVOICE_PREVIEWS[0].id);
  const invoice = INVOICE_PREVIEWS.find((entry) => entry.id === activeId) ?? INVOICE_PREVIEWS[0];
  const variance = invoice.invoiced - invoice.purchaseOrder;
  const status = STATUS_STYLES[invoice.status];

  const amounts = [
    { label: "Purchase order", value: invoice.purchaseOrder },
    { label: "Goods received", value: invoice.received },
    { label: "Invoice", value: invoice.invoiced },
  ];
  const maxAmount = Math.max(...amounts.map((entry) => entry.value));

  return (
    <section id="reconciliation" aria-labelledby="recon-title" className="relative scroll-mt-20 py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          id="recon-title"
          eyebrow="Accounts payable"
          title="Every invoice checked. Automatically."
          description="Orders, receipts, and invoices reconciled in seconds. Only exceptions reach your team."
          align="center"
        />

        <Reveal className="mt-14">
          <SpotlightCard glow="cyan" className="shadow-[0_40px_120px_-40px_rgba(6,182,212,0.25)]">
            <div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
              <div className="flex flex-col gap-2 border-b border-white/10 p-4 md:p-6 lg:border-b-0 lg:border-r">
                <div className="flex items-center justify-between px-2 pb-2">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-[#94A3B8]">Inbox · Today</span>
                  <span className="font-mono text-[11px] tabular-nums text-[#94A3B8]">3 of 1,284</span>
                </div>
                <div role="listbox" aria-label="Invoices" className="flex flex-col gap-2">
                  {INVOICE_PREVIEWS.map((entry) => {
                    const isActive = entry.id === activeId;
                    const entryStatus = STATUS_STYLES[entry.status];
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onClick={() => setActiveId(entry.id)}
                        className={`relative flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                          isActive ? "border-white/15 bg-white/[0.05]" : "border-transparent hover:bg-white/[0.03]"
                        }`}
                      >
                        <span className="flex flex-col gap-0.5">
                          <span className="text-sm font-medium text-[#F8FAFC]">{entry.vendor}</span>
                          <span className="font-mono text-xs tabular-nums text-[#94A3B8]">{entry.invoiceNumber}</span>
                        </span>
                        <span className="flex items-center gap-2 text-right font-mono text-xs tabular-nums text-[#CBD5E1]">
                          <span aria-hidden="true" className={`size-1.5 rounded-full ${entryStatus.dot}`} />
                          {entry.summary}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div aria-live="polite" className="relative min-h-[26rem] p-6 md:p-8">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={invoice.id}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col gap-7"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-[#94A3B8]">
                          {invoice.vendor} · <span className="font-mono tabular-nums">{invoice.invoiceNumber}</span>
                        </span>
                        <span className="text-xl font-medium text-[#F8FAFC]">{invoice.headline}</span>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${status.tone}`}>
                        <StatusIcon status={invoice.status} />
                        {status.label}
                      </span>
                    </div>

                    <div className="flex flex-col gap-3">
                      {amounts.map((entry, index) => (
                        <div key={entry.label} className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-4">
                          <span className="text-xs text-[#94A3B8]">{entry.label}</span>
                          <div className="h-2 overflow-hidden rounded-full bg-white/5">
                            <motion.div
                              className={`h-full rounded-full ${
                                index === 2 && invoice.status === "flagged" ? "bg-amber-300/80" : "bg-gradient-to-r from-[#06B6D4] to-[#10B981]"
                              }`}
                              initial={{ width: 0 }}
                              animate={{ width: `${(entry.value / maxAmount) * 100}%` }}
                              transition={{ duration: 0.7, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
                            />
                          </div>
                          <span className="font-mono text-sm tabular-nums text-[#F8FAFC]">{usdWhole.format(entry.value)}</span>
                        </div>
                      ))}
                    </div>

                    <ul className="grid gap-2 sm:grid-cols-3">
                      {invoice.checks.map((check) => (
                        <li key={check.label} className="flex flex-col gap-2 rounded-xl border border-white/10 bg-[#050608]/60 p-3">
                          <span className="flex items-center justify-between text-xs text-[#94A3B8]">
                            {check.label}
                            <span
                              className={`flex size-5 items-center justify-center rounded-full ${
                                check.pass ? "bg-[#10B981]/15 text-[#6EE7B7]" : "bg-rose-400/15 text-rose-200"
                              }`}
                            >
                              {check.pass ? <Check aria-hidden="true" className="size-3" /> : <X aria-hidden="true" className="size-3" />}
                              <span className="sr-only">{check.pass ? "Passed" : "Failed"}</span>
                            </span>
                          </span>
                          <span className="font-mono text-xs tabular-nums text-[#F8FAFC]">{check.detail}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-[#94A3B8]">
                          {invoice.status === "blocked" ? "Amount protected" : "Variance"}
                        </span>
                        <span
                          className={`font-mono text-3xl tabular-nums ${
                            invoice.status === "matched" ? "text-[#6EE7B7]" : invoice.status === "flagged" ? "text-amber-200" : "text-rose-200"
                          }`}
                        >
                          {invoice.status === "blocked" ? usdWhole.format(invoice.invoiced) : `${variance > 0 ? "+" : ""}${usdWhole.format(variance)}`}
                        </span>
                      </div>
                      <p className="max-w-xs text-pretty text-sm leading-relaxed text-[#94A3B8]">{invoice.resolution}</p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}
