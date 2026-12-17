import { and, eq } from "drizzle-orm";
import { ArrowDownLeft, ArrowUpRight, BookOpenCheck } from "lucide-react";
import { connection } from "next/server";
import { db } from "@/db";
import { accounts, journalEntries, journalLines } from "@/db/schema";
import { formatMinor } from "@/server/finance/format";
import { WORKSPACE_ORGANIZATION_ID } from "@/server/finance/workspace";

export default async function LedgerPage() {
  await connection();
  const entries = await db
    .select()
    .from(journalEntries)
    .where(eq(journalEntries.organizationId, WORKSPACE_ORGANIZATION_ID))
    .orderBy(journalEntries.postedAt);
  const lineRows = entries.length
    ? await db
        .select({
          entryId: journalLines.journalEntryId,
          accountId: accounts.id,
          accountCode: accounts.code,
          accountName: accounts.name,
          debitMinor: journalLines.debitMinor,
          creditMinor: journalLines.creditMinor,
          currency: journalLines.currency,
          memo: journalLines.memo,
        })
        .from(journalLines)
        .innerJoin(journalEntries, eq(journalLines.journalEntryId, journalEntries.id))
        .innerJoin(accounts, and(
          eq(journalLines.accountId, accounts.id),
          eq(accounts.organizationId, WORKSPACE_ORGANIZATION_ID),
        ))
        .where(eq(journalEntries.organizationId, WORKSPACE_ORGANIZATION_ID))
    : [];
  const linesByEntry = new Map<string, typeof lineRows>();
  for (const line of lineRows) {
    const entryLines = linesByEntry.get(line.entryId) ?? [];
    entryLines.push(line);
    linesByEntry.set(line.entryId, entryLines);
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">Accounting</p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-50 md:text-[28px]">General Ledger</h1>
          <p className="mt-2 text-sm text-slate-400">Immutable double-entry postings with debit and credit totals.</p>
        </div>
        <span className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-1.5 text-[10px] text-emerald-300"><BookOpenCheck size={13} /> Balanced journal control</span>
      </div>

      <section className="space-y-3">
        {entries.map((entry) => {
          const lines = linesByEntry.get(entry.id) ?? [];
          const debitTotal = lines.reduce((total, line) => total + line.debitMinor, 0n);
          const creditTotal = lines.reduce((total, line) => total + line.creditMinor, 0n);
          const balanced = debitTotal === creditTotal;
          return (
            <details key={entry.id} className="group overflow-hidden rounded-2xl border border-white/10 bg-[#0E1117]">
              <summary className="grid cursor-pointer list-none gap-3 px-4 py-4 transition hover:bg-white/[0.02] md:grid-cols-[1fr_150px_190px_140px_24px] md:items-center md:px-5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-200">{entry.description}</p>
                  <p className="mt-1 font-mono text-[9px] tabular-nums text-slate-600">{entry.reference} · {entry.id}</p>
                </div>
                <span className="text-[10px] text-slate-500">{entry.status}</span>
                <span className="text-[10px] tabular-nums text-slate-400">DR {formatMinor(debitTotal, lines[0]?.currency ?? "USD")}</span>
                <span className="flex items-center gap-1.5 text-[10px] text-emerald-300"><span className={`size-1.5 rounded-full ${balanced ? "bg-emerald-400" : "bg-rose-400"}`} />{balanced ? "Balanced" : "Out of balance"}</span>
                <span className="hidden text-right text-slate-600 group-open:rotate-90 md:block">›</span>
                <span className="text-[9px] tabular-nums text-slate-600 md:hidden">{entry.postedAt.toLocaleString()}</span>
              </summary>
              <div className="border-t border-white/[0.07]">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[9px] text-slate-500 md:px-5">
                  <span>Posted {entry.postedAt.toLocaleString()}</span>
                  <span className="font-mono tabular-nums">Idempotency: {entry.idempotencyKey}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[580px] text-left">
                    <thead className="bg-white/[0.02] text-[9px] uppercase tracking-wider text-slate-600">
                      <tr><th className="px-5 py-2.5 font-medium">Account</th><th className="px-3 py-2.5 font-medium">Memo</th><th className="px-3 py-2.5 text-right font-medium">Debit</th><th className="px-5 py-2.5 text-right font-medium">Credit</th></tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {lines.map((line, index) => (
                        <tr key={`${entry.id}-${line.accountId}-${index}`}>
                          <td className="px-5 py-3"><span className="text-[10px] text-slate-300">{line.accountName}</span><span className="ml-2 font-mono text-[9px] text-slate-600">{line.accountCode}</span></td>
                          <td className="px-3 py-3 text-[9px] text-slate-500">{line.memo ?? "—"}</td>
                          <td className="px-3 py-3 text-right text-[10px] tabular-nums text-slate-300">{line.debitMinor ? <span className="inline-flex items-center gap-1"><ArrowUpRight size={11} />{formatMinor(line.debitMinor, line.currency)}</span> : "—"}</td>
                          <td className="px-5 py-3 text-right text-[10px] tabular-nums text-slate-300">{line.creditMinor ? <span className="inline-flex items-center gap-1"><ArrowDownLeft size={11} />{formatMinor(line.creditMinor, line.currency)}</span> : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="border-t border-white/[0.08] bg-white/[0.02] text-[10px] font-semibold tabular-nums text-slate-200">
                      <tr><td colSpan={2} className="px-5 py-3">Entry totals · {balanced ? "DR = CR" : "IMBALANCED"}</td><td className="px-3 py-3 text-right">{formatMinor(debitTotal, lines[0]?.currency ?? "USD")}</td><td className="px-5 py-3 text-right">{formatMinor(creditTotal, lines[0]?.currency ?? "USD")}</td></tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </details>
          );
        })}
        {entries.length === 0 && <div className="rounded-2xl border border-white/10 bg-[#0E1117] px-5 py-16 text-center text-sm text-slate-500">No journal entries have been posted.</div>}
      </section>
    </div>
  );
}
