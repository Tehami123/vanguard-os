import { Building2, ChevronDown } from "lucide-react";
import Sidebar from "@/components/workspace/Sidebar";

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#06070A] text-[#F8FAFC] md:flex">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <header className="flex min-h-[72px] flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3 md:px-8">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Organization</p>
            <div className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-100">
              <Building2 size={15} className="text-slate-500" />
              Acme Global Logistics
              <ChevronDown size={14} className="text-slate-600" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-500 sm:inline">Morgan Chen, CFO</span>
            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-emerald-300">
              OWNER
            </span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
