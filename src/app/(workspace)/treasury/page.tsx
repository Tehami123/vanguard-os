import { eq, inArray } from "drizzle-orm";
import { ArrowDownRight, ArrowUpRight, Landmark } from "lucide-react";
import { connection } from "next/server";
import { db } from "@/db";
import { accounts, journalEntries, journalLines } from "@/db/schema";
import { formatMinor } from "@/server/finance/format";
import { WORKSPACE_ORGANIZATION_ID } from "@/server/finance/workspace";

export default async function TreasuryPage() {
  await connection();
  const accountRows = await db
    .select()
    .from(accounts)
    .where(eq(accounts.organizationId, WORKSPACE_ORGANIZATION_ID))
    .orderBy(accounts.currency, accounts.code);
  const entryRows = await db
    .select({ id: journalEntries.id })
    .from(journalEntries)
    .where(eq(journalEntries.organizationId, WORKSPACE_ORGANIZATION_ID));
  const entryIds = entryRows.map((entry) => entry.id);
  const lineRows = entryIds.length
    ? await db.select().from(journalLines).where(inArray(journalLines.journalEntryId, entryIds))
    : [];
  const accountById = new Map(accountRows.map((account) => [account.id, account]));
  const balances = new Map(accountRows.map((account) => [account.id, 0n]));

  for (const line of lineRows) {
    const account = accountById.get(line.accountId);
    if (!account || account.currency !== line.currency) continue;
    balances.set(
      account.id,
      (balances.get(account.id) ?? 0n) + line.debitMinor - line.creditMinor,
    );
  }

  const currencyTotals = new Map<string, bigint>();
  for (const account of accountRows) {
    if (account.type !== "ASSET") continue;
    const signedBalance = balances.get(account.id) ?? 0n;
    currencyTotals.set(account.currency, (currencyTotals.get(account.currency) ?? 0n) + signedBalance);
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">Cash &amp; liquidity</p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50 md:text-[28px]">Treasury</h1>
        <p className="mt-2 text-sm text-slate-400">Multi-currency account balances calculated from posted ledger activity.</p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(["USD", "EUR", "GBP", "PKR"] as const).map((currency) => {
          const total = currencyTotals.get(currency) ?? 0n;
          return (
            <div key={currency} className="rounded-2xl border border-white/10 bg-[#0E1117] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{currency} position</span>
                <span className="flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400"><Landmark size={15} /></span>
              </div>
              <p className="mt-5 text-2xl font-semibold tabular-nums text-slate-100">{formatMinor(total, currency)}</p>
              <p className="mt-2 text-[10px] text-slate-600">Net asset balance · native currency</p>
            </div>
          );
        })}
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0E1117]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Chart of accounts</h2>
            <p className="mt-1 text-[10px] text-slate-500">Balances are displayed on each account&apos;s normal side.</p>
          </div>
          <span className="rounded-md border border-white/10 px-2 py-1 text-[10px] tabular-nums text-slate-500">{accountRows.length} accounts</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="border-b border-white/[0.07] bg-white/[0.02] text-[9px] uppercase tracking-[0.14em] text-slate-600">
              <tr><th className="px-5 py-3 font-medium">Account</th><th className="px-4 py-3 font-medium">Type</th><th className="px-4 py-3 font-medium">Currency</th><th className="px-5 py-3 text-right font-medium">Balance</th></tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {accountRows.map((account) => {
                const rawBalance = balances.get(account.id) ?? 0n;
                const normalBalance = account.type === "ASSET" || account.type === "EXPENSE" ? rawBalance : -rawBalance;
                const isCreditNormal = account.type === "LIABILITY" || account.type === "EQUITY" || account.type === "REVENUE";
                return (
                  <tr key={account.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5">
                      <div className="text-xs font-medium text-slate-200">{account.name}</div>
                      <div className="mt-1 font-mono text-[9px] tabular-nums text-slate-600">{account.code}</div>
                    </td>
                    <td className="px-4 py-3.5"><span className="rounded-md border border-white/[0.08] px-2 py-1 text-[9px] text-slate-400">{account.type}</span></td>
                    <td className="px-4 py-3.5 text-[10px] tabular-nums text-slate-500">{account.currency}</td>
                    <td className="px-5 py-3.5 text-right">
                      <span className={`inline-flex items-center justify-end gap-1.5 text-xs font-medium tabular-nums ${normalBalance < 0n ? "text-amber-300" : "text-slate-200"}`}>
                        {normalBalance < 0n ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}
                        {formatMinor(normalBalance, account.currency)}
                      </span>
                      <span className="ml-2 text-[9px] text-slate-600">{isCreditNormal ? "CR" : "DR"}</span>
                    </td>
                  </tr>
                );
              })}
              {accountRows.length === 0 && <tr><td colSpan={4} className="px-5 py-12 text-center text-xs text-slate-500">No accounts are configured for this organization.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="border-t border-white/[0.07] px-5 py-3 text-[10px] text-slate-600">No foreign-exchange conversion is applied; balances remain in their native currencies.</p>
      </section>
    </div>
  );
}
