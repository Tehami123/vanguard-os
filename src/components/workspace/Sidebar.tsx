"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  ArrowLeftRight,
  ClipboardCheck,
  Landmark,
  ScrollText,
  ShieldCheck,
} from "lucide-react";

const navigation = [
  { href: "/ap-reconciliation", label: "AP Reconciliation", detail: "Three-way matching", icon: ClipboardCheck },
  { href: "/treasury", label: "Treasury", detail: "Accounts & balances", icon: Landmark },
  { href: "/ledger", label: "General Ledger", detail: "Journal entries", icon: ScrollText },
  { href: "/audit", label: "Audit Trail", detail: "Integrity & history", icon: ShieldCheck },
] as const;

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-white/10 bg-[#0E1117] px-4 py-5 md:min-h-screen md:w-[264px] md:border-b-0 md:border-r md:px-5">
      <Link href="/ap-reconciliation" className="flex items-center gap-3 px-2">
        <span className="flex size-10 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
          <ArrowLeftRight size={19} strokeWidth={1.8} />
        </span>
        <span>
          <span className="block text-sm font-semibold tracking-[0.12em] text-slate-100">VANGUARD</span>
          <span className="mt-0.5 block text-[10px] uppercase tracking-[0.2em] text-slate-500">Treasury OS</span>
        </span>
      </Link>

      <p className="mb-3 mt-9 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
        Finance workspace
      </p>
      <nav aria-label="Workspace navigation" className="flex gap-1 overflow-x-auto md:flex-col">
        {navigation.map(({ href, label, detail, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`group flex min-w-max items-center gap-3 rounded-xl px-3 py-3 transition-colors ${
                active
                  ? "border border-white/10 bg-white/[0.06] text-white"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
              }`}
            >
              <Icon size={17} strokeWidth={1.8} className={active ? "text-emerald-300" : "text-slate-500 group-hover:text-slate-300"} />
              <span>
                <span className="block text-xs font-medium">{label}</span>
                <span className="mt-1 hidden text-[10px] text-slate-500 md:block">{detail}</span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden border-t border-white/10 pt-5 md:block">
        <Link href="/" className="flex items-center gap-2 px-3 py-2 text-xs text-slate-500 transition hover:text-slate-200">
          <ArrowLeft size={14} />
          Back to Landing
        </Link>
        <div className="mt-5 rounded-xl border border-white/10 bg-[#090B10] p-3">
          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-300">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Systems operational
          </div>
          <p className="mt-2 text-[10px] leading-4 text-slate-500">Ledger and audit services are ready.</p>
        </div>
      </div>
      <Link href="/" className="mt-3 flex items-center gap-2 px-3 py-2 text-xs text-slate-500 transition hover:text-slate-200 md:hidden">
        <ArrowLeft size={14} />
        Back to Landing
      </Link>
    </aside>
  );
}
