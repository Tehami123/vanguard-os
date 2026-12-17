"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Compass,
  Monitor,
  Moon,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { useLenis } from "lenis/react";
import { usePrefersReducedMotion } from "./SmoothScrollProvider";
import { type NavThemeMode, type ThemePreference } from "./types";

interface LandingSidebar3DProps {
  open: boolean;
  onClose: () => void;
  effectiveTheme: NavThemeMode;
  themePreference: ThemePreference;
  onChangeThemePreference: (pref: ThemePreference) => void;
}

interface SidebarLink {
  index: string;
  label: string;
  subtitle: string;
  href: string;
}

const SIDEBAR_LINKS: readonly SidebarLink[] = [
  {
    index: "01",
    label: "Global Settlement Globe",
    subtitle: "6 multi-currency corridors & live FX nodes",
    href: "#global-network",
  },
  {
    index: "02",
    label: "Business & CFO Impact",
    subtitle: "3-way match, FX spread & industry playbooks",
    href: "#how-it-helps",
  },
  {
    index: "03",
    label: "3D Treasury Vault & Cards",
    subtitle: "USD, EUR, GBP & PKR accounts & metal cards",
    href: "#treasury-vault",
  },
  {
    index: "04",
    label: "Reconciliation Pipeline",
    subtitle: "5-stage contract-to-SHA-256 settlement flow",
    href: "#reconciliation-pipeline",
  },
  {
    index: "05",
    label: "4-Layer Architecture Stack",
    subtitle: "Scroll-exploded deterministic ledger hardware",
    href: "#platform",
  },
  {
    index: "06",
    label: "ROI & Leakage Calculator",
    subtitle: "Model annual AP savings & SaaS tier",
    href: "#roi-calculator",
  },
  {
    index: "07",
    label: "Trust & Persistence Invariants",
    subtitle: "BigInt, multi-tenancy, SHA-256 & idempotency",
    href: "#trust-invariants",
  },
];

export function LandingSidebar3D({
  open,
  onClose,
  effectiveTheme,
  themePreference,
  onChangeThemePreference,
}: LandingSidebar3DProps) {
  const lenis = useLenis();
  const prefersReducedMotion = usePrefersReducedMotion();
  const isLight = effectiveTheme === "light";

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const handleJump = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    const target = document.querySelector(href);
    if (target instanceof HTMLElement && lenis) {
      e.preventDefault();
      onClose();
      lenis.scrollTo(target, { offset: -64, duration: 1.05 });
    } else {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Vanguard OS Navigation Drawer"
          className="fixed inset-0 z-[60] flex justify-end"
          style={{ perspective: "1200px" }}
        >
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* 3D Tilting Slide-Over Panel */}
          <motion.aside
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { x: "100%", rotateY: -18, opacity: 0.7 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { x: 0, rotateY: 0, opacity: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { x: "100%", rotateY: -14, opacity: 0.4 }
            }
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            style={{ transformOrigin: "right center" }}
            className={`relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l p-6 shadow-2xl ${
              isLight
                ? "border-slate-200 bg-white text-slate-950"
                : "border-white/10 bg-[#080A0F] text-zinc-100"
            }`}
          >
            <div>
              {/* Drawer Header */}
              <div
                className={`flex items-center justify-between border-b pb-4 ${
                  isLight ? "border-slate-200" : "border-white/10"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Compass
                    className={`h-4 w-4 ${
                      isLight ? "text-emerald-600" : "text-emerald-400"
                    }`}
                  />
                  <div>
                    <div className="text-sm font-semibold tracking-tight">
                      Vanguard OS Index
                    </div>
                    <div
                      className={`font-mono text-[10px] uppercase tracking-wider ${
                        isLight ? "text-slate-500" : "text-zinc-500"
                      }`}
                    >
                      Quick Jump &amp; Theme Control
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation drawer"
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                    isLight
                      ? "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      : "border-white/10 bg-[#0F131A] text-zinc-300 hover:border-white/25"
                  }`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Theme Override Switcher */}
              <div
                className={`mt-5 rounded-xl border p-3.5 ${
                  isLight
                    ? "border-slate-200 bg-slate-50"
                    : "border-white/10 bg-[#0D1017]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      isLight ? "text-slate-500" : "text-zinc-400"
                    }`}
                  >
                    Surface Theme Mode
                  </span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      isLight ? "text-emerald-700" : "text-emerald-400"
                    }`}
                  >
                    Active: {effectiveTheme.toUpperCase()}
                  </span>
                </div>

                <div
                  className={`mt-2.5 grid grid-cols-3 gap-1.5 rounded-lg border p-1 ${
                    isLight
                      ? "border-slate-200 bg-white"
                      : "border-white/10 bg-[#050608]"
                  }`}
                >
                  {[
                    {
                      id: "auto" as const,
                      label: "Scroll Sync",
                      icon: Monitor,
                    },
                    { id: "light" as const, label: "Light", icon: Sun },
                    { id: "dark" as const, label: "Dark", icon: Moon },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = themePreference === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeThemePreference(opt.id)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 font-mono text-[11px] font-medium transition-all ${
                          active
                            ? isLight
                              ? "bg-slate-950 text-white shadow-sm"
                              : "bg-zinc-100 text-[#050608] shadow-sm"
                            : isLight
                              ? "text-slate-600 hover:text-slate-950"
                              : "text-zinc-400 hover:text-zinc-100"
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section Jump Links */}
              <nav aria-label="Section Directory" className="mt-5 space-y-1.5">
                {SIDEBAR_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleJump(e, item.href)}
                    className={`group flex items-start justify-between rounded-lg border px-3.5 py-2.5 transition-all ${
                      isLight
                        ? "border-transparent hover:border-slate-200 hover:bg-slate-50"
                        : "border-transparent hover:border-white/10 hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                          isLight ? "text-emerald-700" : "text-emerald-400"
                        }`}
                      >
                        {item.index}
                      </span>
                      <div>
                        <div className="text-sm font-medium tracking-tight">
                          {item.label}
                        </div>
                        <div
                          className={`text-[11px] ${
                            isLight ? "text-slate-500" : "text-zinc-500"
                          }`}
                        >
                          {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight
                      className={`mt-1 h-3.5 w-3.5 opacity-40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 ${
                        isLight ? "text-slate-700" : "text-zinc-300"
                      }`}
                    />
                  </a>
                ))}
              </nav>
            </div>

            {/* Bottom System Status & Demo CTA */}
            <div className="mt-6 space-y-4">
              <div
                className={`rounded-xl border p-3.5 ${
                  isLight
                    ? "border-slate-200 bg-slate-50"
                    : "border-white/10 bg-[#0D1017]"
                }`}
              >
                <div className="flex items-center justify-between border-b border-current/10 pb-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-500">
                    <Activity className="h-3 w-3" />
                    SYSTEM TELEMETRY
                  </span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      isLight ? "text-slate-500" : "text-zinc-400"
                    }`}
                  >
                    99.99% UPTIME
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 font-mono text-[10px] tabular-nums">
                  <div>
                    <span
                      className={isLight ? "text-slate-500" : "text-zinc-500"}
                    >
                      LEDGER:{" "}
                    </span>
                    <span
                      className={
                        isLight ? "font-semibold text-emerald-700" : "text-emerald-400"
                      }
                    >
                      BALANCED
                    </span>
                  </div>
                  <div>
                    <span
                      className={isLight ? "text-slate-500" : "text-zinc-500"}
                    >
                      AUDIT:{" "}
                    </span>
                    <span
                      className={
                        isLight ? "font-semibold text-emerald-700" : "text-emerald-400"
                      }
                    >
                      SHA-256 OK
                    </span>
                  </div>
                  <div>
                    <span
                      className={isLight ? "text-slate-500" : "text-zinc-500"}
                    >
                      RAILS:{" "}
                    </span>
                    <span className="font-semibold">4 CURRENCIES</span>
                  </div>
                  <div>
                    <span
                      className={isLight ? "text-slate-500" : "text-zinc-500"}
                    >
                      SETTLEMENT:{" "}
                    </span>
                    <span className="font-semibold">&lt; 4.0s</span>
                  </div>
                </div>
              </div>

              <Link
                href="/ap-reconciliation"
                onClick={onClose}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-xs font-semibold tracking-tight transition-colors ${
                  isLight
                    ? "bg-slate-950 text-white hover:bg-slate-800"
                    : "bg-zinc-100 text-[#050608] hover:bg-white"
                }`}
              >
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Launch Demo Workspace
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
