"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Monitor, Moon, PanelRight, Sun } from "lucide-react";
import { useLenis } from "lenis/react";
import { usePrefersReducedMotion } from "./SmoothScrollProvider";
import { type NavThemeMode, type ThemePreference } from "./types";

interface LandingNavbarProps {
  themeMode: NavThemeMode;
  themePreference: ThemePreference;
  onCycleThemePreference: () => void;
  onOpenSidebar: () => void;
}

interface NavLinkItem {
  label: string;
  href: string;
  sectionId: string;
}

const NAV_LINKS: readonly NavLinkItem[] = [
  {
    label: "Global Network",
    href: "#global-network",
    sectionId: "global-network",
  },
  { label: "Workflows", href: "#how-it-helps", sectionId: "how-it-helps" },
  { label: "Architecture", href: "#platform", sectionId: "platform" },
  {
    label: "ROI Calculator",
    href: "#roi-calculator",
    sectionId: "roi-calculator",
  },
];

function ThemeModeIcon({ preference }: { preference: ThemePreference }) {
  switch (preference) {
    case "light":
      return <Sun className="h-3.5 w-3.5 text-amber-500" />;
    case "dark":
      return <Moon className="h-3.5 w-3.5 text-emerald-400" />;
    case "auto":
      return <Monitor className="h-3.5 w-3.5 text-emerald-500" />;
  }
}

export function LandingNavbar({
  themeMode,
  themePreference,
  onCycleThemePreference,
  onOpenSidebar,
}: LandingNavbarProps) {
  const lenis = useLenis();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeSectionId, setActiveSectionId] =
    useState<string>("global-network");
  const isLight = themeMode === "light";

  useEffect(() => {
    const elements = NAV_LINKS.map((item) =>
      document.getElementById(item.sectionId),
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.05, 0.25, 0.5],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (!href.startsWith("#")) return;
    const target = document.querySelector(href);
    if (!(target instanceof HTMLElement)) return;
    e.preventDefault();
    if (lenis) {
      lenis.scrollTo(target, { offset: -64, duration: 1.05 });
    } else {
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  };

  return (
    <header
      style={{
        backgroundColor: "var(--vg-nav-bg)",
        borderColor: "var(--vg-border)",
        color: "var(--vg-fg)",
      }}
      className="sticky top-0 z-50 border-b backdrop-blur-md transition-colors duration-300"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-3">
          <div
            style={{
              borderColor: "var(--vg-border)",
              backgroundColor: "var(--vg-card-bg)",
            }}
            className="flex h-8 w-8 items-center justify-center rounded border transition-colors duration-300"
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
                className={`hidden items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider transition-colors duration-300 sm:inline-flex ${
                  isLight
                    ? "border-emerald-600/25 bg-emerald-500/10 text-emerald-700"
                    : "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Treasury OS
              </span>
            </div>
            <span
              style={{ color: "var(--vg-muted)" }}
              className="hidden text-[11px] sm:block"
            >
              Spend &amp; AP Control
            </span>
          </div>
        </Link>

        {/* Desktop Links with Active Section Indicator */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeSectionId === item.sectionId;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleAnchorClick(e, item.href)}
                aria-current={isActive ? "location" : undefined}
                className={`relative rounded-md px-3 py-1.5 text-xs font-medium uppercase tracking-wider transition-colors duration-200 ${
                  isActive
                    ? isLight
                      ? "bg-slate-900/[0.05] text-[#090D16]"
                      : "bg-white/[0.07] text-[#F8FAFC]"
                    : isLight
                      ? "text-[#475569] hover:text-[#090D16]"
                      : "text-[#94A3B8] hover:text-[#F8FAFC]"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  )}
                  {item.label}
                </span>
              </a>
            );
          })}
        </nav>

        {/* Theme + Menu + Primary CTA */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCycleThemePreference}
            title={`Theme mode: ${themePreference} (click to switch)`}
            aria-label={`Switch theme mode (currently ${themePreference})`}
            style={{
              borderColor: "var(--vg-border)",
              backgroundColor: "var(--vg-card-bg)",
            }}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition-colors duration-200 ${
              isLight
                ? "text-[#475569] hover:border-slate-300 hover:text-[#090D16]"
                : "text-[#94A3B8] hover:border-white/25 hover:text-[#F8FAFC]"
            }`}
          >
            <ThemeModeIcon preference={themePreference} />
            <span className="hidden font-mono uppercase sm:inline">
              {themePreference === "auto" ? "Auto" : themePreference}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation drawer"
            style={{
              borderColor: "var(--vg-border)",
              backgroundColor: "var(--vg-card-bg)",
              color: "var(--vg-fg)",
            }}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-200 ${
              isLight ? "hover:border-slate-300" : "hover:border-white/25"
            }`}
          >
            <PanelRight className="h-3.5 w-3.5 text-emerald-500" />
            <span className="hidden sm:inline">Menu</span>
          </button>

          <Link
            href="/ap-reconciliation"
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold tracking-tight transition-colors duration-300 ${
              isLight
                ? "bg-[#090D16] text-white hover:bg-slate-800"
                : "bg-[#F8FAFC] text-[#06070A] hover:bg-white"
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
