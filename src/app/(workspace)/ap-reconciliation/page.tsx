import { eq, inArray } from "drizzle-orm";
import { AlertTriangle, ArrowUpRight, FileCheck2, Files, ShieldAlert } from "lucide-react";
import { connection } from "next/server";
import { db } from "@/db";
import {
  contracts,
  invoiceLineItems,
  invoices,
  purchaseOrders,
  vendors,
} from "@/db/schema";
import type { Currency } from "@/server/finance/format";
import type { ReconciliationFlag } from "@/server/finance/ledger";
import { WORKSPACE_ACTOR_ID, WORKSPACE_ORGANIZATION_ID } from "@/server/finance/workspace";
import ApReconciliationClient, {
  type ReconciliationInvoice,
} from "@/components/workspace/ApReconciliationClient";

const knownFlags = [
  "CONTRACT_RATE_VIOLATION",
  "PO_QUANTITY_MISMATCH",
  "DUPLICATE_INVOICE",
  "EXPIRED_CONTRACT",
] as const satisfies readonly ReconciliationFlag[];

export default async function ApReconciliationPage() {
  await connection();
  const invoiceRows = await db
    .select()
    .from(invoices)
    .where(eq(invoices.organizationId, WORKSPACE_ORGANIZATION_ID))
    .orderBy(invoices.createdAt);
  const [vendorRows, poRows, contractRows] = await Promise.all([
    db.select().from(vendors).where(eq(vendors.organizationId, WORKSPACE_ORGANIZATION_ID)),
    db.select().from(purchaseOrders).where(eq(purchaseOrders.organizationId, WORKSPACE_ORGANIZATION_ID)),
    db.select().from(contracts).where(eq(contracts.organizationId, WORKSPACE_ORGANIZATION_ID)),
  ]);
  const invoiceIds = invoiceRows.map((invoice) => invoice.id);
  const lineRows = invoiceIds.length
    ? await db.select().from(invoiceLineItems).where(inArray(invoiceLineItems.invoiceId, invoiceIds))
    : [];
  const vendorById = new Map(vendorRows.map((vendor) => [vendor.id, vendor]));
  const poById = new Map(poRows.map((po) => [po.id, po]));
  const contractById = new Map(contractRows.map((contract) => [contract.id, contract]));
  const linesByInvoice = new Map<string, typeof lineRows>();
  for (const line of lineRows) {
    const invoiceLines = linesByInvoice.get(line.invoiceId) ?? [];
    invoiceLines.push(line);
    linesByInvoice.set(line.invoiceId, invoiceLines);
  }
  const invoiceNumberCounts = new Map<string, number>();
  for (const invoice of invoiceRows) {
    const key = invoice.invoiceNumber.toLocaleLowerCase();
    invoiceNumberCounts.set(key, (invoiceNumberCounts.get(key) ?? 0) + 1);
  }

  const now = new Date();
  const data: ReconciliationInvoice[] = invoiceRows.map((invoice) => {
    const vendor = vendorById.get(invoice.vendorId);
    const po = invoice.purchaseOrderId ? poById.get(invoice.purchaseOrderId) : undefined;
    const contract = po?.contractId ? contractById.get(po.contractId) : undefined;
    const lines = linesByInvoice.get(invoice.id) ?? [];
    const flags = new Set<ReconciliationFlag>();

    if (contract) {
      if ((contract.effectiveTo && contract.effectiveTo < now) || contract.effectiveFrom > now) {
        flags.add("EXPIRED_CONTRACT");
      }
      if (lines.some((line) => line.unitPriceMinor > contract.rateCapMinor)) {
        flags.add("CONTRACT_RATE_VIOLATION");
      }
    }
    if (po && invoice.totalMinor !== po.totalApprovedMinor) {
      flags.add("PO_QUANTITY_MISMATCH");
    }
    if ((invoiceNumberCounts.get(invoice.invoiceNumber.toLocaleLowerCase()) ?? 0) > 1) {
      flags.add("DUPLICATE_INVOICE");
    }
    for (const line of lines) {
      const lineFlag = knownFlags.find((flag) => flag === line.violationReason);
      if (lineFlag) flags.add(lineFlag);
    }

    return {
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      vendorName: vendor?.name ?? "Unknown vendor",
      totalMinor: invoice.totalMinor,
      currency: invoice.currency as Currency,
      status: invoice.status,
      createdAt: invoice.createdAt.toISOString(),
      flags: Array.from(flags),
      purchaseOrder: po
        ? { poNumber: po.poNumber, totalApprovedMinor: po.totalApprovedMinor, currency: po.currency as Currency }
        : null,
      contract: contract
        ? { title: contract.title, rateCapMinor: contract.rateCapMinor, currency: contract.currency as Currency }
        : null,
      lines: lines.map((line) => ({
        id: line.id,
        description: line.description,
        quantity: line.quantity,
        unitPriceMinor: line.unitPriceMinor,
        totalMinor: line.totalMinor,
        varianceMinor: line.varianceMinor,
        violationReason: line.violationReason,
      })),
    };
  });

  const flaggedCount = data.filter((invoice) => invoice.flags.length > 0).length;
  const pendingCount = data.filter((invoice) => invoice.status === "PENDING_REVIEW").length;
  const approvedCount = data.filter((invoice) => invoice.status === "APPROVED").length;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">
            <span>Accounts payable</span><span className="text-slate-700">/</span><span>Control center</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-50 md:text-[28px]">AP Reconciliation</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">Match invoices against approved purchase orders and contract terms before they reach the ledger.</p>
        </div>
        <span className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1.5 text-[11px] text-emerald-300">
          <span className="size-1.5 rounded-full bg-emerald-400" /> Live reconciliation
        </span>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Invoices in queue" value={String(data.length)} icon={<Files size={16} />} tone="slate" />
        <Metric label="Exceptions flagged" value={String(flaggedCount)} icon={<ShieldAlert size={16} />} tone="amber" />
        <Metric label="Pending review" value={String(pendingCount)} icon={<AlertTriangle size={16} />} tone="slate" />
        <Metric label="Approved this cycle" value={String(approvedCount)} icon={<FileCheck2 size={16} />} tone="emerald" />
      </section>

      <ApReconciliationClient
        invoices={data}
        organizationId={WORKSPACE_ORGANIZATION_ID}
        actorId={WORKSPACE_ACTOR_ID}
      />
      <p className="flex items-center gap-1.5 text-[10px] text-slate-600">
        <ArrowUpRight size={12} /> Exception flags are derived from invoice lines, purchase orders, and active contract limits.
      </p>
    </div>
  );
}

function Metric({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone: "slate" | "amber" | "emerald";
}) {
  const iconTone = tone === "amber" ? "text-amber-300" : tone === "emerald" ? "text-emerald-300" : "text-slate-400";
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0E1117] p-4">
      <div className={`mb-4 flex size-8 items-center justify-center rounded-lg bg-white/[0.04] ${iconTone}`}>{icon}</div>
      <p className="text-2xl font-semibold tabular-nums text-slate-100">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{label}</p>
    </div>
  );
}
