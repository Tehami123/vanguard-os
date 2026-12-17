"use client";

import Link from "next/link";
import { ArrowUpRight, PanelRight, ShieldCheck } from "lucide-react";
import { useLenis } from "lenis/react";
import { type NavThemeMode } from "./types";

interface LandingNavbarProps {
  themeMode: NavThemeMode;
  onOpenSidebar: () => void;
}

interface NavLinkItem {
  label: string;
  href: string;
}

const NAV_LINKS: readonly NavLinkItem[] = [
  { label: "Global Network", href: "#global-network" },
  { label: "How It Helps", href: "#how-it-helps" },
  { label: "Treasury Vault", href: "#treasury-vault" },
  { label: "Platform", href: "#platform" },
  { label: "ROI Calculator", href: "#roi-calculator" },
];

export function LandingNavbar({
  themeMode,
  onOpenSidebar,
}: LandingNavbarProps) {
  const lenis = useLenis();
  const isLight = themeMode === "light";

  const handleAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (!href.startsWith("#")) return;
    const target = document.querySelector(href);
    if (target instanceof HTMLElement && lenis) {
      e.preventDefault();
      lenis.scrollTo(target, { offset: -64, duration: 1.1 });
    }
  };

  return (
    <header
      style={{
        backgroundColor: "var(--vg-nav-bg)",
        color: "var(--vg-fg)",
        borderColor: "var(--vg-border)",
      }}
      className="sticky top-0 z-50 border-b backdrop-blur-md transition-colors duration-300"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-3">
          <div
            style={{
              backgroundColor: "var(--vg-card-bg)",
              borderColor: "var(--vg-border)",
              color: "var(--vg-fg)",
            }}
            className="flex h-8 w-8 items-center justify-center rounded border transition-transform duration-200 group-hover:scale-[1.03]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                d="M4 5.5L12 19L20 5.5"
                stroke="currentColor"
                strokeWidth="1.85"
                strokeLinecap="square"
              />
              <path
                d="M8.5 5.5L12 11.5L15.5 5.5"
                stroke="#10B981"
                strokeWidth="1.6"
                strokeLinecap="square"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight">
                Vanguard OS
              </span>
              <span
                style={{
                  backgroundColor: "var(--vg-badge-bg)",
                  color: "var(--vg-badge-fg)",
                  borderColor: "var(--vg-border)",
                }}
                className="hidden items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider sm:inline-flex"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live Ledger
              </span>
            </div>
            <span
              style={{ color: "var(--vg-muted)" }}
              className="hidden text-[11px] sm:block"
            >
              Treasury &amp; Spend OS
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleAnchorClick(e, item.href)}
              style={{ color: "var(--vg-muted)" }}
              className="text-xs font-medium uppercase tracking-wider transition-opacity hover:opacity-75"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions + 3D Sidebar Drawer Trigger */}
        <div className="flex items-center gap-2.5">
          <span
            style={{ color: "var(--vg-muted)" }}
            className="hidden items-center gap-1.5 font-mono text-[11px] xl:inline-flex"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            SHA-256
          </span>

          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open 3D navigation and theme sidebar"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors duration-200 ${
              isLight
                ? "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                : "border-white/15 bg-[#0D1017] text-zinc-200 hover:border-white/30"
            }`}
          >
            <PanelRight className="h-3.5 w-3.5 text-emerald-500" />
            <span className="hidden sm:inline">Menu</span>
          </button>

          <Link
            href="/ap-reconciliation"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold tracking-tight transition-colors duration-300 ${
              isLight
                ? "bg-slate-950 text-white hover:bg-slate-800"
                : "bg-zinc-100 text-[#050608] hover:bg-white"
            }`}
          >
            <span className="hidden sm:inline">Launch Demo Workspace</span>
            <span className="sm:hidden">Demo</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
