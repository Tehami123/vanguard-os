"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, Fingerprint, LoaderCircle, ShieldCheck } from "lucide-react";
import { runAuditVerification } from "@/server/actions/finance";
import { WORKSPACE_ORGANIZATION_ID } from "@/server/finance/workspace";

type AuditRow = {
  id: string;
  sequence: number;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  prevHash: string;
  currentHash: string;
  createdAt: string;
};

export default function AuditClient({ rows }: { rows: AuditRow[] }) {
  const [isPending, startTransition] = useTransition();
  const [verification, setVerification] = useState<{
    valid: boolean;
    checkedCount: number;
    brokenAtSequence?: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  function verify() {
    setError(null);
    startTransition(async () => {
      try {
        setVerification(await runAuditVerification(WORKSPACE_ORGANIZATION_ID));
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Audit verification failed.");
      }
    });
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">Controls</p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-50 md:text-[28px]">Audit Trail</h1>
          <p className="mt-2 text-sm text-slate-400">Append-only activity records with SHA-256 chain verification.</p>
        </div>
        <button
          type="button"
          onClick={verify}
          disabled={isPending}
          className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.08] disabled:opacity-50"
        >
          {isPending ? <LoaderCircle size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
          Verify Audit Chain
        </button>
      </div>

      {verification && (
        <div role="status" className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${verification.valid ? "border-emerald-400/20 bg-emerald-400/[0.06]" : "border-rose-400/20 bg-rose-400/[0.06]"}`}>
          <div className="flex items-center gap-3">
            {verification.valid ? <CheckCircle2 size={17} className="text-emerald-300" /> : <AlertTriangle size={17} className="text-rose-300" />}
            <div>
              <p className={`text-xs font-semibold ${verification.valid ? "text-emerald-300" : "text-rose-300"}`}>{verification.valid ? "Chain verified" : `Tampering detected at sequence ${verification.brokenAtSequence}`}</p>
              <p className="mt-1 text-[10px] text-slate-500">{verification.checkedCount} records checked</p>
            </div>
          </div>
          <span className="font-mono text-[9px] tabular-nums text-slate-500">{verification.valid ? "SHA-256 · INTEGRITY CONFIRMED" : "SHA-256 · INTEGRITY FAILURE"}</span>
        </div>
      )}
      {error && <div role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/[0.05] px-4 py-3 text-xs text-rose-300">{error}</div>}

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0E1117]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Immutable event history</h2>
            <p className="mt-1 text-[10px] text-slate-500">Entries are organization-scoped and cryptographically linked.</p>
          </div>
          <span className="rounded-md border border-white/10 px-2 py-1 text-[10px] tabular-nums text-slate-500">{rows.length} events</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[830px] text-left">
            <thead className="border-b border-white/[0.07] bg-white/[0.02] text-[9px] uppercase tracking-[0.13em] text-slate-600">
              <tr><th className="px-5 py-3 font-medium">Sequence / Time</th><th className="px-4 py-3 font-medium">Action</th><th className="px-4 py-3 font-medium">Actor / Entity</th><th className="px-4 py-3 font-medium">Previous hash</th><th className="px-5 py-3 font-medium">Current hash</th></tr>
            </thead>
            <tbody className="divide-y divide-white/[0.055]">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <p className="font-mono text-[10px] font-medium tabular-nums text-slate-300">#{row.sequence}</p>
                    <p className="mt-1 text-[9px] tabular-nums text-slate-600">{new Date(row.createdAt).toLocaleString()}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-[10px] font-medium text-slate-300">{row.action}</p>
                    <p className="mt-1 text-[9px] text-slate-600">{row.entityType}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="flex items-center gap-1.5 font-mono text-[9px] tabular-nums text-slate-400"><Fingerprint size={11} />{row.actorId.slice(0, 8)}…{row.actorId.slice(-4)}</p>
                    <p className="mt-1 font-mono text-[9px] tabular-nums text-slate-600">{row.entityId.slice(0, 8)}…{row.entityId.slice(-4)}</p>
                  </td>
                  <HashCell value={row.prevHash} />
                  <HashCell value={row.currentHash} />
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={5} className="px-5 py-14 text-center text-xs text-slate-500">No audit records have been recorded.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function HashCell({ value }: { value: string }) {
  return (
    <td className="px-4 py-3.5">
      <span title={value} className="font-mono text-[9px] tabular-nums text-slate-500">{value.slice(0, 10)}…{value.slice(-8)}</span>
    </td>
  );
}
