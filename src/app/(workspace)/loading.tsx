import { LoaderCircle } from "lucide-react";

export default function WorkspaceLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0E1117] px-4 py-3 text-xs text-slate-400">
        <LoaderCircle size={15} className="animate-spin text-emerald-300" />
        Loading organization workspace
      </div>
    </div>
  );
}
