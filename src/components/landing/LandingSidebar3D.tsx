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
    subtitle: "6 currency corridors and live FX settlement",
    href: "#global-network",
  },
  {
    index: "02",
    label: "Workflows & Savings",
    subtitle: "Rate protection, FX spreads, and industry playbooks",
    href: "#how-it-helps",
  },
  {
    index: "03",
    label: "Platform Architecture",
    subtitle: "Interactive 4-layer treasury control stack",
    href: "#platform",
  },
  {
    index: "04",
    label: "ROI Calculator",
    subtitle: "Estimate annual AP recovery and hours saved",
    href: "#roi-calculator",
  },
  {
    index: "05",
    label: "Audit & Controls",
    subtitle: "Entity permissions and tamper-evident records",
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

    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [open, onClose, lenis]);

  const handleJump = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    const target = document.querySelector(href);
    if (!(target instanceof HTMLElement)) {
      onClose();
      return;
    }
    e.preventDefault();
    onClose();

    requestAnimationFrame(() => {
      if (lenis) {
        lenis.start();
        lenis.scrollTo(target, { offset: -64, duration: 1.05 });
      } else {
        target.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    });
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

          {/* Slide-Over Panel */}
          <motion.aside
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { x: "100%", rotateY: -14, opacity: 0.8 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { x: 0, rotateY: 0, opacity: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { x: "100%", rotateY: -10, opacity: 0.45 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 290, damping: 30 }
            }
            style={{ transformOrigin: "right center" }}
            className={`relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l p-6 shadow-2xl transition-colors duration-300 ${
              isLight
                ? "border-slate-200 bg-white text-[#090D16]"
                : "border-white/10 bg-[#06070A] text-[#F8FAFC]"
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
                      Vanguard OS
                    </div>
                    <div
                      className={`font-mono text-[10px] uppercase tracking-wider ${
                        isLight ? "text-[#475569]" : "text-[#94A3B8]"
                      }`}
                    >
                      Directory &amp; Appearance
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation drawer"
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                    isLight
                      ? "border-slate-200 bg-slate-50 text-[#475569] hover:bg-slate-100 hover:text-[#090D16]"
                      : "border-white/10 bg-[#0E1117] text-[#94A3B8] hover:border-white/25 hover:text-[#F8FAFC]"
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
                    : "border-white/10 bg-[#0E1117]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      isLight ? "text-[#475569]" : "text-[#94A3B8]"
                    }`}
                  >
                    Theme Mode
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
                      : "border-white/10 bg-[#06070A]"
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
                              ? "bg-[#090D16] text-white shadow-sm"
                              : "bg-[#F8FAFC] text-[#06070A] shadow-sm"
                            : isLight
                              ? "text-[#475569] hover:text-[#090D16]"
                              : "text-[#94A3B8] hover:text-[#F8FAFC]"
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
                        : "border-transparent hover:border-white/10 hover:bg-[#0E1117]"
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
                            isLight ? "text-[#475569]" : "text-[#94A3B8]"
                          }`}
                        >
                          {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight
                      className={`mt-1 h-3.5 w-3.5 opacity-40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 ${
                        isLight ? "text-[#090D16]" : "text-[#F8FAFC]"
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
                    : "border-white/10 bg-[#0E1117]"
                }`}
              >
                <div
                  className={`flex items-center justify-between border-b pb-2 ${
                    isLight ? "border-slate-200" : "border-white/10"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-500">
                    <Activity className="h-3 w-3" />
                    PLATFORM STATUS
                  </span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      isLight ? "text-[#475569]" : "text-[#94A3B8]"
                    }`}
                  >
                    99.99% UPTIME
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 font-mono text-[10px] tabular-nums">
                  <div>
                    <span
                      className={isLight ? "text-[#475569]" : "text-[#94A3B8]"}
                    >
                      LEDGER:{" "}
                    </span>
                    <span
                      className={
                        isLight
                          ? "font-semibold text-emerald-700"
                          : "text-emerald-400"
                      }
                    >
                      BALANCED
                    </span>
                  </div>
                  <div>
                    <span
                      className={isLight ? "text-[#475569]" : "text-[#94A3B8]"}
                    >
                      AUDIT:{" "}
                    </span>
                    <span
                      className={
                        isLight
                          ? "font-semibold text-emerald-700"
                          : "text-emerald-400"
                      }
                    >
                      VERIFIED
                    </span>
                  </div>
                  <div>
                    <span
                      className={isLight ? "text-[#475569]" : "text-[#94A3B8]"}
                    >
                      CURRENCIES:{" "}
                    </span>
                    <span className="font-semibold">6 ACTIVE</span>
                  </div>
                  <div>
                    <span
                      className={isLight ? "text-[#475569]" : "text-[#94A3B8]"}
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
                    ? "bg-[#090D16] text-white hover:bg-slate-800"
                    : "bg-[#F8FAFC] text-[#06070A] hover:bg-white"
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
