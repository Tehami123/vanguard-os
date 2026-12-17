"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import {
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  CopyCheck,
  Lock,
  ShieldCheck,
  Users,
} from "lucide-react";
import { ArchitectureStack3D } from "./ArchitectureStack3D";
import { BusinessImpactSection } from "./BusinessImpactSection";
import { GlowCard, type GlowAccent } from "./GlowCard";
import { LandingNavbar } from "./LandingNavbar";
import { LandingSidebar3D } from "./LandingSidebar3D";
import { RoiCalculator } from "./RoiCalculator";
import { usePrefersReducedMotion } from "./SmoothScrollProvider";
import { TreasuryGlobe } from "./TreasuryGlobe";
import { type NavThemeMode, type ThemePreference } from "./types";

gsap.registerPlugin(ScrollTrigger);

interface TrustInvariant {
  title: string;
  tag: string;
  description: string;
  icon: "precision" | "access" | "audit" | "duplicates";
  accent: GlowAccent;
}

const TRUST_INVARIANTS: readonly TrustInvariant[] = [
  {
    title: "Exact Cent Precision",
    tag: "ZERO ROUNDING DRIFT",
    description:
      "Calculate every invoice, FX conversion, and ledger balance to the exact minor unit.",
    icon: "precision",
    accent: "emerald",
  },
  {
    title: "Entity & Role Controls",
    tag: "4-ROLE PERMISSIONS",
    description:
      "Enforce clear separation across owners, finance approvers, employees, and external auditors.",
    icon: "access",
    accent: "sky",
  },
  {
    title: "Audit-Ready Records",
    tag: "TAMPER-EVIDENT",
    description:
      "Maintain an immutable, time-stamped log of every approval, payout, and policy change.",
    icon: "audit",
    accent: "indigo",
  },
  {
    title: "Duplicate Protection",
    tag: "PAYOUT GUARD",
    description:
      "Detect duplicate bills and retry submissions automatically before funds leave your account.",
    icon: "duplicates",
    accent: "amber",
  },
];

function TrustIcon({ kind }: { kind: TrustInvariant["icon"] }) {
  switch (kind) {
    case "precision":
      return <Lock className="h-4 w-4 text-emerald-500" />;
    case "access":
      return <Users className="h-4 w-4 text-sky-500" />;
    case "audit":
      return <CheckCircle2 className="h-4 w-4 text-indigo-500" />;
    case "duplicates":
      return <CopyCheck className="h-4 w-4 text-amber-500" />;
  }
}

const DARK_VARS = {
  backgroundColor: "#06070A",
  color: "#F8FAFC",
  "--vg-bg": "#06070A",
  "--vg-fg": "#F8FAFC",
  "--vg-muted": "#94A3B8",
  "--vg-card-bg": "#0E1117",
  "--vg-card-subtle": "#141923",
  "--vg-border": "rgba(255, 255, 255, 0.10)",
  "--vg-badge-bg": "rgba(16, 185, 129, 0.12)",
  "--vg-badge-fg": "#34D399",
  "--vg-nav-bg": "rgba(6, 7, 10, 0.84)",
} as const;

const LIGHT_VARS = {
  backgroundColor: "#F8FAFC",
  color: "#090D16",
  "--vg-bg": "#F8FAFC",
  "--vg-fg": "#090D16",
  "--vg-muted": "#475569",
  "--vg-card-bg": "#FFFFFF",
  "--vg-card-subtle": "#F1F5F9",
  "--vg-border": "rgba(15, 23, 42, 0.10)",
  "--vg-badge-bg": "rgba(16, 185, 129, 0.10)",
  "--vg-badge-fg": "#047857",
  "--vg-nav-bg": "rgba(248, 250, 252, 0.88)",
} as const;

function applyThemeVars(el: HTMLElement, mode: NavThemeMode): void {
  const vars = mode === "light" ? LIGHT_VARS : DARK_VARS;
  el.style.backgroundColor = vars.backgroundColor;
  el.style.color = vars.color;
  el.style.setProperty("--vg-bg", vars["--vg-bg"]);
  el.style.setProperty("--vg-fg", vars["--vg-fg"]);
  el.style.setProperty("--vg-muted", vars["--vg-muted"]);
  el.style.setProperty("--vg-card-bg", vars["--vg-card-bg"]);
  el.style.setProperty("--vg-card-subtle", vars["--vg-card-subtle"]);
  el.style.setProperty("--vg-border", vars["--vg-border"]);
  el.style.setProperty("--vg-badge-bg", vars["--vg-badge-bg"]);
  el.style.setProperty("--vg-badge-fg", vars["--vg-badge-fg"]);
  el.style.setProperty("--vg-nav-bg", vars["--vg-nav-bg"]);
}

export function LandingExperience() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const darkToLightTriggerRef = useRef<HTMLDivElement | null>(null);
  const enterPlatformDarkRef = useRef<HTMLDivElement | null>(null);
  const leavePlatformLightRef = useRef<HTMLDivElement | null>(null);
  const lightToDarkTriggerRef = useRef<HTMLDivElement | null>(null);
  const scrollThemeRef = useRef<NavThemeMode>("dark");

  const [scrollTheme, setScrollTheme] = useState<NavThemeMode>("dark");
  const [themePreference, setThemePreference] =
    useState<ThemePreference>("auto");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  const prefersReducedMotion = usePrefersReducedMotion();
  const lenis = useLenis();

  const effectiveTheme: NavThemeMode =
    themePreference === "auto" ? scrollTheme : themePreference;
  const isLight = effectiveTheme === "light";

  const commitScrollTheme = useCallback((next: NavThemeMode) => {
    if (scrollThemeRef.current !== next) {
      scrollThemeRef.current = next;
      setScrollTheme(next);
    }
  }, []);

  useEffect(() => {
    if (!rootRef.current) return;
    if (themePreference === "light") {
      applyThemeVars(rootRef.current, "light");
    } else if (themePreference === "dark") {
      applyThemeVars(rootRef.current, "dark");
    }
  }, [themePreference]);

  useGSAP(
    () => {
      const rootEl = rootRef.current;
      const toLightEl = darkToLightTriggerRef.current;
      const enterDarkEl = enterPlatformDarkRef.current;
      const leaveLightEl = leavePlatformLightRef.current;
      const toDarkEl = lightToDarkTriggerRef.current;
      if (
        !rootEl ||
        !toLightEl ||
        !enterDarkEl ||
        !leaveLightEl ||
        !toDarkEl
      ) {
        return;
      }

      ScrollTrigger.refresh();

      if (themePreference !== "auto") {
        applyThemeVars(rootEl, themePreference);
        return;
      }

      if (prefersReducedMotion) {
        const setLight = () => {
          applyThemeVars(rootEl, "light");
          commitScrollTheme("light");
        };
        const setDark = () => {
          applyThemeVars(rootEl, "dark");
          commitScrollTheme("dark");
        };

        ScrollTrigger.create({
          trigger: toLightEl,
          start: "top 60%",
          onEnter: setLight,
          onLeaveBack: setDark,
        });
        ScrollTrigger.create({
          trigger: enterDarkEl,
          start: "top 55%",
          onEnter: setDark,
          onLeaveBack: setLight,
        });
        ScrollTrigger.create({
          trigger: leaveLightEl,
          start: "top 55%",
          onEnter: setLight,
          onLeaveBack: setDark,
        });
        ScrollTrigger.create({
          trigger: toDarkEl,
          start: "top 55%",
          onEnter: setDark,
          onLeaveBack: setLight,
        });
        return;
      }

      // 1. Hero (Dark) -> Business Impact (Light)
      gsap.fromTo(
        rootEl,
        { ...DARK_VARS },
        {
          ...LIGHT_VARS,
          ease: "none",
          scrollTrigger: {
            trigger: toLightEl,
            start: "top 88%",
            end: "bottom 35%",
            scrub: 0.55,
            onUpdate: (self) => {
              commitScrollTheme(self.progress >= 0.5 ? "light" : "dark");
            },
          },
        },
      );

      // 2. Business Impact (Light) -> Platform Architecture (Dark)
      gsap.fromTo(
        rootEl,
        { ...LIGHT_VARS },
        {
          ...DARK_VARS,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: enterDarkEl,
            start: "top 88%",
            end: "bottom 30%",
            scrub: 0.55,
            onUpdate: (self) => {
              commitScrollTheme(self.progress >= 0.5 ? "dark" : "light");
            },
          },
        },
      );

      // 3. Platform Architecture (Dark) -> ROI Calculator (Light)
      gsap.fromTo(
        rootEl,
        { ...DARK_VARS },
        {
          ...LIGHT_VARS,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: leaveLightEl,
            start: "top 85%",
            end: "bottom 30%",
            scrub: 0.55,
            onUpdate: (self) => {
              commitScrollTheme(self.progress >= 0.5 ? "light" : "dark");
            },
          },
        },
      );

      // 4. ROI Calculator (Light) -> Trust & Footer (Dark)
      gsap.fromTo(
        rootEl,
        { ...LIGHT_VARS },
        {
          ...DARK_VARS,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: toDarkEl,
            start: "top 88%",
            end: "top 28%",
            scrub: 0.55,
            onUpdate: (self) => {
              commitScrollTheme(self.progress >= 0.5 ? "dark" : "light");
            },
          },
        },
      );
    },
    {
      scope: rootRef,
      dependencies: [prefersReducedMotion, themePreference, commitScrollTheme],
    },
  );

  const handleSceneReady = useCallback(() => {
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  const handleCycleThemePreference = useCallback(() => {
    setThemePreference((prev) =>
      prev === "auto" ? "light" : prev === "light" ? "dark" : "auto",
    );
  }, []);

  const scrollToSection = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (!href.startsWith("#")) return;
      const target = document.querySelector(href);
      if (!(target instanceof HTMLElement)) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -64, duration: 1.1 });
      } else {
        target.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    },
    [lenis, prefersReducedMotion],
  );

  return (
    <div
      ref={rootRef}
      className="relative flex min-h-screen flex-col bg-[#06070A] text-[#F8FAFC]"
    >
      <LandingNavbar
        themeMode={effectiveTheme}
        themePreference={themePreference}
        onCycleThemePreference={handleCycleThemePreference}
        onOpenSidebar={() => setSidebarOpen(true)}
      />

      <LandingSidebar3D
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        effectiveTheme={effectiveTheme}
        themePreference={themePreference}
        onChangeThemePreference={setThemePreference}
      />

      <main className="flex-1">
        {/* ================================================================
            ACT 1: Hero + Interactive 3D Global Settlement Globe
           ================================================================ */}
        <section
          id="global-network"
          className="relative overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-16"
        >
          {/* Subtle architectural grid backdrop */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 bg-[size:52px_52px] ${
              isLight
                ? "bg-[linear-gradient(to_right,rgba(15,23,42,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.04)_1px,transparent_1px)]"
                : "bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)]"
            }`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(16,185,129,0.12),transparent)]"
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
              {/* Left Column: Concise Executive Value Proposition */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="lg:col-span-6"
              >
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-medium tabular-nums transition-colors duration-300 ${
                    isLight
                      ? "border-emerald-600/25 bg-emerald-500/10 text-emerald-700"
                      : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  $4.2B+ Annual Volume Reconciled · Zero Rounding Drift
                </div>

                <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-[3.4rem] lg:leading-[1.06]">
                  Control global spend and settle invoices faster.
                </h1>

                <p
                  style={{ color: "var(--vg-muted)" }}
                  className="mt-5 max-w-xl text-base leading-relaxed sm:text-lg"
                >
                  Automate purchase order matching, enforce approval policies,
                  and manage multi-currency treasury accounts from one
                  workspace.
                </p>

                {/* Dual CTAs */}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/ap-reconciliation"
                    className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold tracking-tight transition-colors duration-300 ${
                      isLight
                        ? "bg-[#090D16] text-white hover:bg-slate-800"
                        : "bg-[#F8FAFC] text-[#06070A] hover:bg-white"
                    }`}
                  >
                    Launch Demo Workspace
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <a
                    href="#how-it-helps"
                    onClick={(e) => scrollToSection(e, "#how-it-helps")}
                    style={{
                      borderColor: "var(--vg-border)",
                      backgroundColor: "var(--vg-card-bg)",
                      color: "var(--vg-fg)",
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border px-5 py-3.5 text-sm font-medium transition-colors duration-200 hover:border-emerald-500/40"
                  >
                    Scroll to Explore
                    <ArrowDown className="h-4 w-4 text-emerald-500" />
                  </a>
                </div>

                {/* Compact Pointer-Reactive KPI Strip */}
                <div className="mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {[
                    { label: "Accuracy", value: "Exact Cent" },
                    { label: "Settlement", value: "< 4s Finality" },
                    { label: "Corridors", value: "6 FX Hubs" },
                    { label: "Controls", value: "Audit-Ready" },
                  ].map((spec) => (
                    <GlowCard
                      key={spec.label}
                      themeMode={effectiveTheme}
                      accent="emerald"
                      spotlightRadius={180}
                      style={{
                        backgroundColor: "var(--vg-card-bg)",
                        borderColor: "var(--vg-border)",
                      }}
                      className="rounded-xl border p-3.5"
                    >
                      <div
                        style={{ color: "var(--vg-muted)" }}
                        className="font-mono text-[10px] uppercase tracking-wider"
                      >
                        {spec.label}
                      </div>
                      <div className="mt-1 font-mono text-xs font-semibold tabular-nums">
                        {spec.value}
                      </div>
                    </GlowCard>
                  ))}
                </div>
              </motion.div>

              {/* Right Column: Interactive 3D Global Settlement Globe */}
              <div className="lg:col-span-6">
                <TreasuryGlobe
                  themeMode={effectiveTheme}
                  onSceneReady={handleSceneReady}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            ACT 2: Scrubbed Dark -> Light Theme Transition Bridge
           ================================================================ */}
        <div
          ref={darkToLightTriggerRef}
          style={{ borderColor: "var(--vg-border)" }}
          className="relative flex min-h-[22vh] items-center justify-center border-y px-4 py-12"
        >
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-500">
              BUILT FOR MODERN TREASURY
            </span>
            <p className="mt-2.5 text-xl font-medium tracking-tight opacity-90 sm:text-2xl">
              Catch overcharges early and protect cash runway across every
              entity.
            </p>
          </div>
        </div>

        {/* ================================================================
            ACT 3: Business Value & Workflows
           ================================================================ */}
        <BusinessImpactSection themeMode={effectiveTheme} />

        {/* Smooth Transition Bridge: Light -> Dark Platform Architecture */}
        <div
          ref={enterPlatformDarkRef}
          aria-hidden="true"
          className="h-24 w-full"
        />

        {/* ================================================================
            ACT 4: Interactive 3D Architecture Stack
           ================================================================ */}
        <ArchitectureStack3D
          themeMode={effectiveTheme}
          onSceneReady={handleSceneReady}
        />

        {/* Smooth Transition Bridge: Dark Platform Architecture -> Light ROI */}
        <div
          ref={leavePlatformLightRef}
          aria-hidden="true"
          className="h-24 w-full"
        />

        {/* ================================================================
            ACT 5: Interactive ROI Calculator
           ================================================================ */}
        <RoiCalculator themeMode={effectiveTheme} />

        {/* ================================================================
            ACT 6: Enterprise Controls, Final CTA & Minimal Footer
           ================================================================ */}
        <div ref={lightToDarkTriggerRef} className="pt-6">
          <section
            id="trust-invariants"
            style={{ borderColor: "var(--vg-border)" }}
            className="scroll-mt-16 border-t py-20 sm:py-24"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div
                style={{ borderColor: "var(--vg-border)" }}
                className="flex flex-col justify-between gap-4 border-b pb-8 md:flex-row md:items-end"
              >
                <div>
                  <div
                    className={`inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest transition-colors duration-300 ${
                      isLight ? "text-emerald-700" : "text-emerald-400"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    CONTROLS &amp; RELIABILITY
                  </div>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                    Built for finance teams and auditors.
                  </h2>
                </div>
                <span
                  style={{ color: "var(--vg-muted)" }}
                  className="font-mono text-[11px] tabular-nums"
                >
                  SOC 2 TYPE II · MULTI-ENTITY · ZERO ROUNDING DRIFT
                </span>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {TRUST_INVARIANTS.map((item) => (
                  <GlowCard
                    key={item.title}
                    as="article"
                    themeMode={effectiveTheme}
                    accent={item.accent}
                    spotlightRadius={280}
                    style={{
                      backgroundColor: "var(--vg-card-bg)",
                      borderColor: "var(--vg-border)",
                    }}
                    className={`rounded-xl border p-5 ${
                      isLight ? "shadow-sm" : "shadow-[0_14px_36px_rgba(0,0,0,0.35)]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <TrustIcon kind={item.icon} />
                      <span
                        className={`font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors duration-300 ${
                          isLight ? "text-emerald-700" : "text-emerald-400"
                        }`}
                      >
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-semibold">{item.title}</h3>
                    <p
                      style={{ color: "var(--vg-muted)" }}
                      className="mt-2 text-xs leading-relaxed"
                    >
                      {item.description}
                    </p>
                  </GlowCard>
                ))}
              </div>

              {/* Final Conversion Banner */}
              <GlowCard
                themeMode={effectiveTheme}
                accent="emerald"
                spotlightRadius={460}
                elevateOnHover={false}
                style={{
                  backgroundColor: "var(--vg-card-bg)",
                  borderColor: "var(--vg-border)",
                }}
                className={`mt-14 rounded-2xl border p-8 ${
                  isLight
                    ? "shadow-[0_14px_40px_rgba(15,23,42,0.06)]"
                    : "shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
                }`}
                contentClassName="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center"
              >
                <div>
                  <div
                    className={`font-mono text-[11px] uppercase tracking-widest transition-colors duration-300 ${
                      isLight ? "text-emerald-700" : "text-emerald-400"
                    }`}
                  >
                    INTERACTIVE DEMO
                  </div>
                  <h3 className="mt-2 text-2xl font-semibold tracking-tight">
                    Explore live invoice matching and treasury accounts.
                  </h3>
                  <p
                    style={{ color: "var(--vg-muted)" }}
                    className="mt-1.5 max-w-xl text-sm"
                  >
                    Review flagged rate variances, multi-currency balances, and
                    audit-ready ledger postings in the seeded sandbox.
                  </p>
                </div>
                <Link
                  href="/ap-reconciliation"
                  className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold tracking-tight transition-colors duration-300 ${
                    isLight
                      ? "bg-[#090D16] text-white hover:bg-slate-800"
                      : "bg-[#F8FAFC] text-[#06070A] hover:bg-white"
                  }`}
                >
                  Launch Demo Workspace
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </GlowCard>
            </div>
          </section>

          {/* Minimal Balanced Footer */}
          <footer
            style={{
              borderColor: "var(--vg-border)",
              backgroundColor: "var(--vg-bg)",
              color: "var(--vg-fg)",
            }}
            className="border-t py-12"
          >
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
              <div>
                <div className="text-sm font-semibold">Vanguard OS</div>
                <p
                  style={{ color: "var(--vg-muted)" }}
                  className="mt-2 text-xs leading-relaxed"
                >
                  Corporate spend control, automated invoice matching, and
                  multi-currency treasury.
                </p>
              </div>

              <div>
                <div
                  style={{ color: "var(--vg-muted)" }}
                  className="font-mono text-[10px] uppercase tracking-wider"
                >
                  Platform
                </div>
                <ul
                  style={{ color: "var(--vg-muted)" }}
                  className="mt-3 space-y-2 text-xs"
                >
                  <li>
                    <a
                      href="#global-network"
                      onClick={(e) => scrollToSection(e, "#global-network")}
                      className="hover:underline"
                    >
                      Global Settlement Globe
                    </a>
                  </li>
                  <li>
                    <a
                      href="#platform"
                      onClick={(e) => scrollToSection(e, "#platform")}
                      className="hover:underline"
                    >
                      4-Layer Architecture
                    </a>
                  </li>
                  <li>
                    <Link href="/ap-reconciliation" className="hover:underline">
                      Demo Workspace
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <div
                  style={{ color: "var(--vg-muted)" }}
                  className="font-mono text-[10px] uppercase tracking-wider"
                >
                  Solutions
                </div>
                <ul
                  style={{ color: "var(--vg-muted)" }}
                  className="mt-3 space-y-2 text-xs"
                >
                  <li>
                    <a
                      href="#how-it-helps"
                      onClick={(e) => scrollToSection(e, "#how-it-helps")}
                      className="hover:underline"
                    >
                      Workflows &amp; Savings
                    </a>
                  </li>
                  <li>
                    <a
                      href="#roi-calculator"
                      onClick={(e) => scrollToSection(e, "#roi-calculator")}
                      className="hover:underline"
                    >
                      ROI Calculator
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <div
                  style={{ color: "var(--vg-muted)" }}
                  className="font-mono text-[10px] uppercase tracking-wider"
                >
                  Coverage
                </div>
                <div
                  style={{ color: "var(--vg-muted)" }}
                  className="mt-3 space-y-1.5 font-mono text-[11px] tabular-nums"
                >
                  <div>Precision: Exact Cent</div>
                  <div>Audit Trail: Verifiable</div>
                  <div>Currencies: USD · EUR · GBP · PKR</div>
                </div>
              </div>
            </div>

            <div
              style={{
                borderColor: "var(--vg-border)",
                color: "var(--vg-muted)",
              }}
              className="mx-auto mt-10 flex max-w-7xl flex-col items-start justify-between gap-3 border-t px-4 pt-6 font-mono text-[11px] sm:flex-row sm:items-center sm:px-6 lg:px-8"
            >
              <span>Vanguard Treasury &amp; Spend OS</span>
              <span>Corporate Spend &amp; Multi-Currency Treasury</span>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
