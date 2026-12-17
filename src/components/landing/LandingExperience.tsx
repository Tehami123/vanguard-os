"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import {
  ArrowDown,
  ArrowUpRight,
  Fingerprint,
  KeyRound,
  Lock,
  ShieldCheck,
  Users,
} from "lucide-react";
import { ArchitectureStack3D } from "./ArchitectureStack3D";
import { BusinessImpactSection } from "./BusinessImpactSection";
import { LandingNavbar } from "./LandingNavbar";
import { RoiCalculator } from "./RoiCalculator";
import { usePrefersReducedMotion } from "./SmoothScrollProvider";
import { TreasuryGlobe } from "./TreasuryGlobe";
import { type NavThemeMode } from "./types";

gsap.registerPlugin(ScrollTrigger);

interface TrustInvariant {
  title: string;
  tag: string;
  description: string;
  icon: "bigint" | "tenancy" | "hash" | "idempotent";
}

const TRUST_INVARIANTS: readonly TrustInvariant[] = [
  {
    title: "BigInt Minor Units",
    tag: "ZERO FLOAT DRIFT",
    description:
      "Every monetary amount is stored and computed in 64-bit integer minor units so rounding drift is mathematically impossible.",
    icon: "bigint",
  },
  {
    title: "Strict Multi-Tenancy",
    tag: "4-ROLE ORG RBAC",
    description:
      "Every query is strictly scoped by organizationId with explicit OWNER, FINANCE_APPROVER, AUDITOR, and EMPLOYEE role gates.",
    icon: "tenancy",
  },
  {
    title: "SHA-256 Audit Chain",
    tag: "TAMPER-EVIDENT",
    description:
      "Every ledger posting or policy change appends a sequential SHA-256 hash linking prevHash to currentHash in audit_logs.",
    icon: "hash",
  },
  {
    title: "Idempotent APIs",
    tag: "EXACTLY-ONCE",
    description:
      "Unique idempotencyKey constraints per organization guarantee zero duplicate payouts or double-posted journals across retries.",
    icon: "idempotent",
  },
];

function TrustIcon({ kind }: { kind: TrustInvariant["icon"] }) {
  switch (kind) {
    case "bigint":
      return <Lock className="h-4 w-4 text-emerald-400" />;
    case "tenancy":
      return <Users className="h-4 w-4 text-emerald-400" />;
    case "hash":
      return <Fingerprint className="h-4 w-4 text-emerald-400" />;
    case "idempotent":
      return <KeyRound className="h-4 w-4 text-emerald-400" />;
  }
}

export function LandingExperience() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const darkToLightTriggerRef = useRef<HTMLDivElement | null>(null);
  const lightToDarkTriggerRef = useRef<HTMLDivElement | null>(null);

  const [navTheme, setNavTheme] = useState<NavThemeMode>("dark");
  const prefersReducedMotion = usePrefersReducedMotion();
  const lenis = useLenis();

  useGSAP(
    () => {
      const rootEl = rootRef.current;
      const toLightEl = darkToLightTriggerRef.current;
      const toDarkEl = lightToDarkTriggerRef.current;
      if (!rootEl || !toLightEl || !toDarkEl) return;

      // Ensure child pin-spacers are accounted for before calculating theme morph triggers
      ScrollTrigger.refresh();

      if (prefersReducedMotion) {
        ScrollTrigger.create({
          trigger: toLightEl,
          start: "top 60%",
          endTrigger: toDarkEl,
          end: "top 55%",
          onEnter: () => {
            rootEl.style.setProperty("--vg-bg", "#F8FAFC");
            rootEl.style.setProperty("--vg-fg", "#09090B");
            rootEl.style.setProperty("--vg-muted", "#475569");
            rootEl.style.setProperty("--vg-card-bg", "#FFFFFF");
            rootEl.style.setProperty("--vg-card-subtle", "#F1F5F9");
            rootEl.style.setProperty("--vg-border", "rgba(15, 23, 42, 0.12)");
            rootEl.style.setProperty("--vg-badge-bg", "rgba(16, 185, 129, 0.10)");
            rootEl.style.setProperty("--vg-badge-fg", "#047857");
            rootEl.style.setProperty("--vg-nav-bg", "rgba(248, 250, 252, 0.86)");
            rootEl.style.backgroundColor = "#F8FAFC";
            rootEl.style.color = "#09090B";
            setNavTheme("light");
          },
          onLeave: () => {
            rootEl.style.setProperty("--vg-bg", "#050608");
            rootEl.style.setProperty("--vg-fg", "#F8FAFC");
            rootEl.style.setProperty("--vg-muted", "#94A3B8");
            rootEl.style.setProperty("--vg-card-bg", "#0B0D12");
            rootEl.style.setProperty("--vg-card-subtle", "#11151E");
            rootEl.style.setProperty("--vg-border", "rgba(255, 255, 255, 0.11)");
            rootEl.style.setProperty("--vg-badge-bg", "rgba(16, 185, 129, 0.12)");
            rootEl.style.setProperty("--vg-badge-fg", "#34D399");
            rootEl.style.setProperty("--vg-nav-bg", "rgba(5, 6, 8, 0.82)");
            rootEl.style.backgroundColor = "#050608";
            rootEl.style.color = "#F8FAFC";
            setNavTheme("dark");
          },
          onEnterBack: () => {
            rootEl.style.setProperty("--vg-bg", "#F8FAFC");
            rootEl.style.setProperty("--vg-fg", "#09090B");
            rootEl.style.setProperty("--vg-muted", "#475569");
            rootEl.style.setProperty("--vg-card-bg", "#FFFFFF");
            rootEl.style.setProperty("--vg-card-subtle", "#F1F5F9");
            rootEl.style.setProperty("--vg-border", "rgba(15, 23, 42, 0.12)");
            rootEl.style.setProperty("--vg-badge-bg", "rgba(16, 185, 129, 0.10)");
            rootEl.style.setProperty("--vg-badge-fg", "#047857");
            rootEl.style.setProperty("--vg-nav-bg", "rgba(248, 250, 252, 0.86)");
            rootEl.style.backgroundColor = "#F8FAFC";
            rootEl.style.color = "#09090B";
            setNavTheme("light");
          },
          onLeaveBack: () => {
            rootEl.style.setProperty("--vg-bg", "#050608");
            rootEl.style.setProperty("--vg-fg", "#F8FAFC");
            rootEl.style.setProperty("--vg-muted", "#94A3B8");
            rootEl.style.setProperty("--vg-card-bg", "#0B0D12");
            rootEl.style.setProperty("--vg-card-subtle", "#11151E");
            rootEl.style.setProperty("--vg-border", "rgba(255, 255, 255, 0.11)");
            rootEl.style.setProperty("--vg-badge-bg", "rgba(16, 185, 129, 0.12)");
            rootEl.style.setProperty("--vg-badge-fg", "#34D399");
            rootEl.style.setProperty("--vg-nav-bg", "rgba(5, 6, 8, 0.82)");
            rootEl.style.backgroundColor = "#050608";
            rootEl.style.color = "#F8FAFC";
            setNavTheme("dark");
          },
        });
        return;
      }

      // Act 2: Scrubbed Dark (#050608) -> Light (#F8FAFC) Theme Morph
      gsap.fromTo(
        rootEl,
        {
          backgroundColor: "#050608",
          color: "#F8FAFC",
          "--vg-bg": "#050608",
          "--vg-fg": "#F8FAFC",
          "--vg-muted": "#94A3B8",
          "--vg-card-bg": "#0B0D12",
          "--vg-card-subtle": "#11151E",
          "--vg-border": "rgba(255, 255, 255, 0.11)",
          "--vg-badge-bg": "rgba(16, 185, 129, 0.12)",
          "--vg-badge-fg": "#34D399",
          "--vg-nav-bg": "rgba(5, 6, 8, 0.82)",
        },
        {
          backgroundColor: "#F8FAFC",
          color: "#09090B",
          "--vg-bg": "#F8FAFC",
          "--vg-fg": "#09090B",
          "--vg-muted": "#475569",
          "--vg-card-bg": "#FFFFFF",
          "--vg-card-subtle": "#F1F5F9",
          "--vg-border": "rgba(15, 23, 42, 0.12)",
          "--vg-badge-bg": "rgba(16, 185, 129, 0.10)",
          "--vg-badge-fg": "#047857",
          "--vg-nav-bg": "rgba(248, 250, 252, 0.86)",
          ease: "none",
          scrollTrigger: {
            trigger: toLightEl,
            start: "top 88%",
            end: "bottom 35%",
            scrub: 0.6,
            onEnter: () => setNavTheme("light"),
            onLeaveBack: () => setNavTheme("dark"),
          },
        },
      );

      // Act 6: Seamless Return from Light (#F8FAFC) -> Obsidian Dark (#050608)
      gsap.fromTo(
        rootEl,
        {
          backgroundColor: "#F8FAFC",
          color: "#09090B",
          "--vg-bg": "#F8FAFC",
          "--vg-fg": "#09090B",
          "--vg-muted": "#475569",
          "--vg-card-bg": "#FFFFFF",
          "--vg-card-subtle": "#F1F5F9",
          "--vg-border": "rgba(15, 23, 42, 0.12)",
          "--vg-badge-bg": "rgba(16, 185, 129, 0.10)",
          "--vg-badge-fg": "#047857",
          "--vg-nav-bg": "rgba(248, 250, 252, 0.86)",
        },
        {
          backgroundColor: "#050608",
          color: "#F8FAFC",
          "--vg-bg": "#050608",
          "--vg-fg": "#F8FAFC",
          "--vg-muted": "#94A3B8",
          "--vg-card-bg": "#0B0D12",
          "--vg-card-subtle": "#11151E",
          "--vg-border": "rgba(255, 255, 255, 0.11)",
          "--vg-badge-bg": "rgba(16, 185, 129, 0.12)",
          "--vg-badge-fg": "#34D399",
          "--vg-nav-bg": "rgba(5, 6, 8, 0.82)",
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: toDarkEl,
            start: "top 88%",
            end: "top 28%",
            scrub: 0.6,
            onEnter: () => setNavTheme("dark"),
            onLeaveBack: () => setNavTheme("light"),
          },
        },
      );
    },
    { scope: rootRef, dependencies: [prefersReducedMotion] },
  );

  const handleSceneReady = useCallback(() => {
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  const handleScrollToExplore = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.querySelector("#how-it-helps");
    if (target instanceof HTMLElement && lenis) {
      e.preventDefault();
      lenis.scrollTo(target, { offset: -64, duration: 1.25 });
    }
  };

  return (
    <div
      ref={rootRef}
      className="relative flex min-h-screen flex-col bg-[#050608] text-[#F8FAFC]"
    >
      <LandingNavbar themeMode={navTheme} />

      <main className="flex-1">
        {/* ================================================================
            ACT 1: Obsidian Dark Hero + Interactive 3D Global Treasury Globe
           ================================================================ */}
        <section
          id="global-network"
          className="relative overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-16"
        >
          {/* Architectural grid backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:52px_52px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(16,185,129,0.12),transparent)]"
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
              {/* Left Column: Hero Copy & Live Telemetry Pill */}
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-[11px] font-medium tabular-nums text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  $4.2B+ Annualized Volume Reconciled · 0.00% Float Drift
                </div>

                <h1 className="mt-6 text-4xl font-semibold tracking-tight text-zinc-50 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">
                  Global treasury &amp; 3-way AP control, cryptographically
                  settled.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
                  Vanguard OS unifies automated contract-to-PO-to-invoice
                  matching, programmable multi-currency spend controls, and a
                  balanced BigInt double-entry ledger anchored by SHA-256 proofs.
                </p>

                {/* Dual CTAs */}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/ap-reconciliation"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-100 px-5 py-3.5 text-sm font-semibold tracking-tight text-[#050608] transition-colors hover:bg-white"
                  >
                    Launch Demo Workspace
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <a
                    href="#how-it-helps"
                    onClick={handleScrollToExplore}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0B0D12] px-5 py-3.5 text-sm font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
                  >
                    Scroll to Explore
                    <ArrowDown className="h-4 w-4 text-emerald-400" />
                  </a>
                </div>

                {/* Institutional Key Specs */}
                <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 sm:grid-cols-4">
                  {[
                    { label: "Precision", value: "BigInt 64-bit" },
                    { label: "Settlement", value: "< 4s Finality" },
                    { label: "Corridors", value: "6 FX Hubs" },
                    { label: "Audit Trail", value: "SHA-256 Chain" },
                  ].map((spec) => (
                    <div key={spec.label} className="bg-[#090B10] p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                        {spec.label}
                      </div>
                      <div className="mt-1 font-mono text-xs font-semibold tabular-nums text-zinc-100">
                        {spec.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Interactive 3D Global Treasury Globe */}
              <div className="lg:col-span-6">
                <TreasuryGlobe onSceneReady={handleSceneReady} />
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            ACT 2: Scrubbed Dark (#050608) -> Light (#F8FAFC) Theme Morph Bridge
           ================================================================ */}
        <div
          ref={darkToLightTriggerRef}
          className="relative flex min-h-[26vh] items-center justify-center border-y border-current/10 px-4 py-14"
        >
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-500">
              FROM INFRASTRUCTURE TO CFO IMPACT
            </span>
            <p className="mt-3 text-xl font-medium tracking-tight opacity-85 sm:text-2xl">
              Every invoice, FX corridor, and journal line verified before capital
              leaves your bank.
            </p>
          </div>
        </div>

        {/* ================================================================
            ACT 3: Light Mode Editorial Showcase — Business Impact & Industries
           ================================================================ */}
        <BusinessImpactSection />

        {/* ================================================================
            ACT 4: Pinned Scroll-Choreographed 3D Architecture Stack
           ================================================================ */}
        <ArchitectureStack3D
          themeMode={navTheme}
          onSceneReady={handleSceneReady}
        />

        {/* ================================================================
            ACT 5: Interactive ROI & Leakage Savings Calculator
           ================================================================ */}
        <RoiCalculator />

        {/* ================================================================
            ACT 6: Seamless Return to Obsidian Dark (#050608) — Trust & CTA
           ================================================================ */}
        <div ref={lightToDarkTriggerRef} className="pt-8">
          <section
            style={{ borderColor: "var(--vg-border)" }}
            className="border-t py-20 sm:py-24"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div
                style={{ borderColor: "var(--vg-border)" }}
                className="flex flex-col justify-between gap-4 border-b pb-8 md:flex-row md:items-end"
              >
                <div>
                  <div
                    style={{ color: "var(--vg-badge-fg)" }}
                    className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    ENTERPRISE TRUST &amp; INVARIANTS
                  </div>
                  <h2
                    style={{ color: "var(--vg-fg)" }}
                    className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
                  >
                    Zero-compromise persistence guarantees.
                  </h2>
                </div>
                <span
                  style={{ color: "var(--vg-muted)" }}
                  className="font-mono text-[11px] tabular-nums"
                >
                  SOC 2 TYPE II · ACID TRANSACTIONS · 0.00% FLOAT DRIFT
                </span>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {TRUST_INVARIANTS.map((item) => (
                  <div
                    key={item.title}
                    style={{
                      backgroundColor: "var(--vg-card-bg)",
                      borderColor: "var(--vg-border)",
                    }}
                    className="rounded-xl border p-5"
                  >
                    <div className="flex items-center gap-2">
                      <TrustIcon kind={item.icon} />
                      <span
                        style={{ color: "var(--vg-badge-fg)" }}
                        className="font-mono text-[10px] font-semibold uppercase tracking-wider"
                      >
                        {item.tag}
                      </span>
                    </div>
                    <h3
                      style={{ color: "var(--vg-fg)" }}
                      className="mt-3 text-sm font-semibold"
                    >
                      {item.title}
                    </h3>
                    <p
                      style={{ color: "var(--vg-muted)" }}
                      className="mt-2 text-xs leading-relaxed"
                    >
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Final Conversion Banner */}
              <div
                style={{
                  backgroundColor: "var(--vg-card-bg)",
                  borderColor: "var(--vg-border)",
                }}
                className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl border p-8 md:flex-row md:items-center"
              >
                <div>
                  <div
                    style={{ color: "var(--vg-badge-fg)" }}
                    className="font-mono text-[11px] uppercase tracking-widest"
                  >
                    LIVE SANDBOX WORKSPACE
                  </div>
                  <h3
                    style={{ color: "var(--vg-fg)" }}
                    className="mt-2 text-2xl font-semibold tracking-tight"
                  >
                    Inspect real 3-way AP matching &amp; double-entry postings.
                  </h3>
                  <p
                    style={{ color: "var(--vg-muted)" }}
                    className="mt-1.5 max-w-xl text-sm"
                  >
                    Explore the seeded Acme Global Logistics ledger with
                    flagged rate violations, multi-currency cash accounts, and
                    verifiable SHA-256 audit sequences.
                  </p>
                </div>
                <Link
                  href="/ap-reconciliation"
                  style={{
                    backgroundColor: "var(--vg-fg)",
                    color: "var(--vg-bg)",
                  }}
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold tracking-tight transition-opacity hover:opacity-90"
                >
                  Launch Demo Workspace
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* Clean Multi-Column Institutional Footer */}
          <footer
            style={{
              backgroundColor: "var(--vg-bg)",
              borderColor: "var(--vg-border)",
            }}
            className="border-t py-12"
          >
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
              <div>
                <div
                  style={{ color: "var(--vg-fg)" }}
                  className="text-sm font-semibold"
                >
                  Vanguard OS
                </div>
                <p
                  style={{ color: "var(--vg-muted)" }}
                  className="mt-2 text-xs leading-relaxed"
                >
                  Institutional Treasury &amp; Spend Operating System for
                  automated 3-way AP reconciliation and cryptographic accounting.
                </p>
              </div>

              <div>
                <div
                  style={{ color: "var(--vg-muted)" }}
                  className="font-mono text-[10px] uppercase tracking-wider"
                >
                  Architecture
                </div>
                <ul
                  style={{ color: "var(--vg-muted)" }}
                  className="mt-3 space-y-2 text-xs"
                >
                  <li>
                    <a
                      href="#global-network"
                      className="transition-opacity hover:opacity-75"
                    >
                      Global Settlement Globe
                    </a>
                  </li>
                  <li>
                    <a
                      href="#platform"
                      className="transition-opacity hover:opacity-75"
                    >
                      4-Layer Treasury Stack
                    </a>
                  </li>
                  <li>
                    <Link
                      href="/ap-reconciliation"
                      className="transition-opacity hover:opacity-75"
                    >
                      AP Reconciliation Demo
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <div
                  style={{ color: "var(--vg-muted)" }}
                  className="font-mono text-[10px] uppercase tracking-wider"
                >
                  Business Value
                </div>
                <ul
                  style={{ color: "var(--vg-muted)" }}
                  className="mt-3 space-y-2 text-xs"
                >
                  <li>
                    <a
                      href="#how-it-helps"
                      className="transition-opacity hover:opacity-75"
                    >
                      CFO Impact Pillars
                    </a>
                  </li>
                  <li>
                    <a
                      href="#roi-calculator"
                      className="transition-opacity hover:opacity-75"
                    >
                      ROI &amp; Leakage Calculator
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <div
                  style={{ color: "var(--vg-muted)" }}
                  className="font-mono text-[10px] uppercase tracking-wider"
                >
                  Security Posture
                </div>
                <div
                  style={{ color: "var(--vg-muted)" }}
                  className="mt-3 space-y-1.5 font-mono text-[11px] tabular-nums"
                >
                  <div>Arithmetic: BigInt Minor Units</div>
                  <div>Audit Chain: SHA-256 Linked</div>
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
              <span>Deterministic Double-Entry Infrastructure</span>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
