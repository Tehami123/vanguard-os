"use client";

import { useMemo, useState, useTransition } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  FileText,
  LoaderCircle,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import { approveAndPostInvoice, disputeInvoice } from "@/server/actions/finance";
import { formatMinor } from "@/server/finance/format";
import type { ReconciliationFlag } from "@/server/finance/ledger";

type InvoiceStatus = "DRAFT" | "PENDING_REVIEW" | "FLAGGED" | "APPROVED" | "PAID" | "DISPUTED";

export interface ReconciliationInvoice {
  id: string;
  invoiceNumber: string;
  vendorName: string;
  totalMinor: bigint;
  currency: "USD" | "EUR" | "GBP" | "PKR";
  status: InvoiceStatus;
  createdAt: string;
  flags: ReconciliationFlag[];
  purchaseOrder: { poNumber: string; totalApprovedMinor: bigint; currency: "USD" | "EUR" | "GBP" | "PKR" } | null;
  contract: { title: string; rateCapMinor: bigint; currency: "USD" | "EUR" | "GBP" | "PKR" } | null;
  lines: {
    id: string;
    description: string;
    quantity: number;
    unitPriceMinor: bigint;
    totalMinor: bigint;
    varianceMinor: bigint;
    violationReason: string | null;
  }[];
}

const filters = ["All", "Flagged", "Pending Review", "Approved", "Disputed"] as const;
type Filter = (typeof filters)[number];

const flagLabels: Record<ReconciliationFlag, string> = {
  CONTRACT_RATE_VIOLATION: "Contract rate violation",
  DUPLICATE_INVOICE: "Duplicate invoice",
  PO_QUANTITY_MISMATCH: "PO quantity mismatch",
  EXPIRED_CONTRACT: "Expired contract",
};

export default function ApReconciliationClient({
  invoices,
  organizationId,
  actorId,
}: {
  invoices: ReconciliationInvoice[];
  organizationId: string;
  actorId: string;
}) {
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(invoices[0]?.id ?? "");
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const visibleInvoices = useMemo(() => invoices.filter((invoice) => {
    const matchesFilter = filter === "All"
      || (filter === "Flagged" && (invoice.flags.length > 0 || invoice.status === "FLAGGED"))
      || (filter === "Pending Review" && (invoice.status === "PENDING_REVIEW" || invoice.status === "DRAFT"))
      || invoice.status === filter.toUpperCase().replace(" ", "_");
    const term = query.trim().toLocaleLowerCase();
    return matchesFilter && (!term || `${invoice.invoiceNumber} ${invoice.vendorName} ${invoice.flags.join(" ")}`.toLocaleLowerCase().includes(term));
  }), [filter, invoices, query]);
  const selected = visibleInvoices.find((invoice) => invoice.id === selectedId) ?? visibleInvoices[0];
  const varianceMinor = selected?.purchaseOrder
    ? selected.totalMinor - selected.purchaseOrder.totalApprovedMinor
    : selected?.lines.reduce((total, line) => total + line.varianceMinor, 0n) ?? 0n;

  function performApprove() {
    if (!selected) return;
    setFeedback(null);
    startTransition(async () => {
      try {
        await approveAndPostInvoice(selected.id, organizationId, actorId);
        setFeedback({ kind: "success", message: `${selected.invoiceNumber} approved and posted to the ledger.` });
      } catch (error) {
        setFeedback({ kind: "error", message: error instanceof Error ? error.message : "Approval failed. Please try again." });
      }
    });
  }

  function performDispute() {
    if (!selected) return;
    setFeedback(null);
    startTransition(async () => {
      try {
        await disputeInvoice(selected.id, organizationId, actorId, reason);
        setReason("");
        setFeedback({ kind: "success", message: `${selected.invoiceNumber} marked as disputed.` });
      } catch (error) {
        setFeedback({ kind: "error", message: error instanceof Error ? error.message : "Dispute failed. Please try again." });
      }
    });
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0E1117]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-4 md:px-5">
        <div className="flex flex-wrap gap-1.5">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-lg px-3 py-2 text-[11px] font-medium transition ${
                filter === item ? "bg-white/[0.09] text-white" : "text-slate-500 hover:bg-white/[0.04] hover:text-slate-300"
              }`}
            >
              {item}
              {item === "Flagged" && <span className="ml-1.5 text-amber-300">{invoices.filter((invoice) => invoice.flags.length > 0 || invoice.status === "FLAGGED").length}</span>}
            </button>
          ))}
        </div>
        <label className="flex min-w-[190px] items-center gap-2 rounded-lg border border-white/10 bg-[#090B10] px-3 py-2 text-slate-500 focus-within:border-white/20">
          <Search size={14} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search invoices..."
            aria-label="Search invoices"
            className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600"
          />
        </label>
      </div>

      <div className="grid min-h-[610px] lg:grid-cols-[minmax(0,1.05fr)_minmax(370px,0.95fr)]">
        <div className="min-w-0 border-b border-white/10 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3 text-[10px] uppercase tracking-[0.15em] text-slate-500 md:px-5">
            <span>Invoice queue</span><span>{visibleInvoices.length} records</span>
          </div>
          <div className="max-h-[650px] overflow-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead className="sticky top-0 z-10 bg-[#0E1117] text-[9px] uppercase tracking-[0.13em] text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-medium md:px-5">Invoice / Vendor</th>
                  <th className="px-3 py-3 font-medium">Amount</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Match</th>
                  <th className="w-8 px-2 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.055]">
                {visibleInvoices.map((invoice) => {
                  const active = selected?.id === invoice.id;
                  return (
                    <tr
                      key={invoice.id}
                      onClick={() => { setSelectedId(invoice.id); setFeedback(null); }}
                      className={`cursor-pointer transition ${active ? "bg-white/[0.045]" : "hover:bg-white/[0.025]"}`}
                    >
                      <td className="px-4 py-3.5 md:px-5">
                        <div className="text-xs font-medium text-slate-200">{invoice.invoiceNumber}</div>
                        <div className="mt-1 text-[10px] text-slate-500">{invoice.vendorName}</div>
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="whitespace-nowrap text-xs font-medium tabular-nums text-slate-200">{formatMinor(invoice.totalMinor, invoice.currency)}</div>
                        <div className="mt-1 text-[9px] tabular-nums text-slate-600">{invoice.currency}</div>
                      </td>
                      <td className="px-3 py-3.5"><StatusBadge status={invoice.status} /></td>
                      <td className="max-w-[155px] px-3 py-3.5">
                        {invoice.flags.length ? (
                          <span className="flex items-center gap-1.5 text-[10px] text-amber-300">
                            <AlertCircle size={12} className="shrink-0" />
                            <span className="truncate">{flagLabels[invoice.flags[0]]}</span>
                            {invoice.flags.length > 1 && <span className="text-slate-500">+{invoice.flags.length - 1}</span>}
                          </span>
                        ) : <span className="text-[10px] text-emerald-400/80">Matched</span>}
                      </td>
                      <td className="px-2 py-3.5 text-slate-600"><ChevronRight size={14} /></td>
                    </tr>
                  );
                })}
                {visibleInvoices.length === 0 && (
                  <tr><td colSpan={5} className="px-5 py-14 text-center text-xs text-slate-500">No invoices match this filter.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="min-w-0">
          {selected ? (
            <div className="flex h-full flex-col">
              <div className="border-b border-white/[0.07] px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-slate-500">
                      <FileText size={13} /> Invoice inspector
                    </div>
                    <h2 className="mt-2 truncate text-lg font-semibold text-slate-100">{selected.invoiceNumber}</h2>
                    <p className="mt-1 text-xs text-slate-500">{selected.vendorName} · created {new Date(selected.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                  </div>
                  <StatusBadge status={selected.status} />
                </div>
                <div className="mt-4 flex items-end justify-between rounded-xl border border-white/[0.07] bg-[#090B10] px-4 py-3">
                  <div>
                    <p className="text-[10px] text-slate-500">Invoice total</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums text-white">{formatMinor(selected.totalMinor, selected.currency)}</p>
                  </div>
                  <span className="mb-1 rounded-md border border-white/10 px-2 py-1 text-[9px] font-medium tracking-wide text-slate-400">{selected.currency}</span>
                </div>
              </div>

              <div className="flex-1 space-y-5 overflow-auto px-5 py-5">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">Line item breakdown</h3>
                    <span className="text-[10px] tabular-nums text-slate-600">{selected.lines.length} items</span>
                  </div>
                  {selected.lines.length ? (
                    <div className="overflow-hidden rounded-xl border border-white/[0.08]">
                      <div className="grid grid-cols-[1fr_auto] border-b border-white/[0.07] bg-white/[0.02] px-3 py-2 text-[9px] uppercase tracking-wider text-slate-600">
                        <span>Description / Qty × Rate</span><span>Line total</span>
                      </div>
                      {selected.lines.map((line) => (
                        <div key={line.id} className="grid grid-cols-[1fr_auto] gap-3 border-b border-white/[0.05] px-3 py-3 last:border-0">
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-300">{line.description}</p>
                            <p className="mt-1 text-[10px] tabular-nums text-slate-600">{line.quantity} × {formatMinor(line.unitPriceMinor, selected.currency)}</p>
                            {line.violationReason && <p className="mt-1.5 flex items-center gap-1 text-[9px] text-amber-300"><ShieldAlert size={10} />{line.violationReason}</p>}
                          </div>
                          <span className="whitespace-nowrap text-[11px] tabular-nums text-slate-300">{formatMinor(line.totalMinor, selected.currency)}</span>
                        </div>
                      ))}
                    </div>
                  ) : <p className="rounded-xl border border-white/[0.08] px-3 py-4 text-xs text-slate-500">No line items attached.</p>}
                </div>

                <div>
                  <h3 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">Three-way match</h3>
                  <div className="space-y-2">
                    <Comparison label="Purchase order" reference={selected.purchaseOrder?.poNumber ?? "No linked PO"} amount={selected.purchaseOrder ? formatMinor(selected.purchaseOrder.totalApprovedMinor, selected.purchaseOrder.currency) : "—"} />
                    <Comparison label="Contract rate cap" reference={selected.contract?.title ?? "No linked contract"} amount={selected.contract ? formatMinor(selected.contract.rateCapMinor, selected.contract.currency) : "—"} />
                    <div className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 ${varianceMinor === 0n ? "border-white/[0.07] bg-white/[0.02]" : "border-amber-400/20 bg-amber-400/[0.045]"}`}>
                      <div>
                        <p className="text-[10px] text-slate-400">PO variance</p>
                        <p className="mt-0.5 text-[9px] text-slate-600">Invoice total less approved PO</p>
                      </div>
                      <span className={`text-xs font-semibold tabular-nums ${varianceMinor === 0n ? "text-slate-300" : "text-amber-300"}`}>{formatMinor(varianceMinor, selected.currency)}</span>
                    </div>
                  </div>
                </div>

                {selected.flags.length > 0 && (
                  <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-3">
                    <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-amber-300"><ShieldAlert size={13} /> Reconciliation exceptions</p>
                    <ul className="mt-2 space-y-1.5">
                      {selected.flags.map((flag) => <li key={flag} className="text-[10px] text-amber-200/80">{flagLabels[flag]}</li>)}
                    </ul>
                  </div>
                )}

                {feedback && (
                  <div role="status" className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[11px] ${feedback.kind === "success" ? "border-emerald-400/20 bg-emerald-400/[0.05] text-emerald-300" : "border-rose-400/20 bg-rose-400/[0.05] text-rose-300"}`}>
                    {feedback.kind === "success" ? <CheckCircle2 size={14} className="mt-0.5 shrink-0" /> : <AlertCircle size={14} className="mt-0.5 shrink-0" />}
                    {feedback.message}
                  </div>
                )}
              </div>

              <div className="border-t border-white/[0.08] bg-[#0B0D12] p-4">
                <label className="mb-3 block">
                  <span className="mb-1.5 block text-[10px] font-medium text-slate-500">Dispute reason</span>
                  <input
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    disabled={isPending || selected.status === "APPROVED" || selected.status === "PAID" || selected.status === "DISPUTED"}
                    placeholder="Required to dispute this invoice"
                    className="w-full rounded-lg border border-white/10 bg-[#080A0F] px-3 py-2 text-[11px] text-slate-200 outline-none placeholder:text-slate-600 focus:border-white/20 disabled:opacity-50"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={performApprove}
                    disabled={isPending || selected.status === "APPROVED" || selected.status === "PAID" || selected.status === "DISPUTED"}
                    className="flex items-center justify-center gap-2 rounded-lg bg-emerald-400 px-3 py-2.5 text-[11px] font-semibold text-[#07120E] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isPending ? <LoaderCircle size={14} className="animate-spin" /> : <Check size={14} />}
                    Approve &amp; Post
                  </button>
                  <button
                    type="button"
                    onClick={performDispute}
                    disabled={isPending || !reason.trim() || selected.status === "APPROVED" || selected.status === "PAID" || selected.status === "DISPUTED"}
                    className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2.5 text-[11px] font-medium text-slate-300 transition hover:border-rose-400/30 hover:bg-rose-400/[0.06] hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isPending ? <LoaderCircle size={14} className="animate-spin" /> : <X size={14} />}
                    Dispute
                  </button>
                </div>
                <p className="mt-2 flex items-center justify-center gap-1 text-[9px] text-slate-600">
                  <CircleDollarSign size={10} /> Posting creates a balanced, audited journal entry.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center px-6 text-center">
              <Search size={20} className="text-slate-600" />
              <p className="mt-3 text-sm text-slate-400">No invoice selected</p>
              <p className="mt-1 text-xs text-slate-600">Change the filter or search to view an invoice.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Comparison({ label, reference, amount }: { label: string; reference: string; amount: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-[10px] text-slate-400">{label}</p>
        <p className="mt-0.5 truncate text-[9px] text-slate-600">{reference}</p>
      </div>
      <span className="whitespace-nowrap text-[10px] tabular-nums text-slate-300">{amount}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: InvoiceStatus }) {
  const styles: Record<InvoiceStatus, string> = {
    DRAFT: "border-white/10 bg-white/[0.04] text-slate-400",
    PENDING_REVIEW: "border-amber-400/20 bg-amber-400/[0.07] text-amber-300",
    FLAGGED: "border-amber-400/20 bg-amber-400/[0.07] text-amber-300",
    APPROVED: "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-300",
    PAID: "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-300",
    DISPUTED: "border-rose-400/20 bg-rose-400/[0.07] text-rose-300",
  };
  return <span className={`whitespace-nowrap rounded-full border px-2 py-1 text-[9px] font-medium ${styles[status]}`}>{status.replace("_", " ")}</span>;
}
