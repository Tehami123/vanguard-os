"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./primitives";
import { useAnchorScroll } from "./LandingNavbar";

const FOOTER_COLUMNS = [
  {
    title: "Platform",
    links: [
      { label: "Network", href: "#network" },
      { label: "Treasury", href: "#treasury" },
      { label: "Workflow", href: "#workflow" },
      { label: "ROI", href: "#roi" },
    ],
  },
  {
    title: "Workspace",
    links: [
      { label: "AP Reconciliation", href: "/ap-reconciliation" },
      { label: "Treasury", href: "/treasury" },
      { label: "Ledger", href: "/ledger" },
      { label: "Audit", href: "/audit" },
    ],
  },
] as const;

export function ClosingSection() {
  const scrollToAnchor = useAnchorScroll();

  return (
    <>
      <section aria-labelledby="cta-title" className="px-5 py-24 md:px-8 md:py-32">
        <Reveal className="mx-auto max-w-7xl">
          <div className="rounded-3xl bg-gradient-to-r from-[#06B6D4]/40 via-white/10 to-[#10B981]/40 p-px">
            <div className="relative flex flex-col items-center gap-8 overflow-hidden rounded-3xl bg-[#0C0F16] px-6 py-20 text-center md:py-24">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_50%_0%,rgba(16,185,129,0.12),transparent_70%)]" />
              <h2 id="cta-title" className="relative text-balance text-4xl font-semibold tracking-tight text-[#F8FAFC] md:text-6xl">
                Run finance like a flagship.
              </h2>
              <p className="relative max-w-md text-pretty text-lg leading-relaxed text-[#94A3B8]">
                Explore the live workspace with real invoices, real policies, real control.
              </p>
              <Link
                href="/ap-reconciliation"
                className="group relative inline-flex items-center gap-2 rounded-full bg-[#F8FAFC] px-7 py-3.5 text-sm font-medium text-[#050608] shadow-[0_0_50px_-10px_rgba(16,185,129,0.6)] transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0F16]"
              >
                Launch Demo Workspace
                <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-white/10">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8">
          <div className="flex flex-col gap-3">
            <span className="text-sm font-semibold text-[#F8FAFC]">
              Vanguard <span className="text-[#94A3B8]">OS</span>
            </span>
            <p className="max-w-xs text-sm leading-relaxed text-[#94A3B8]">
              Treasury and spend control for finance teams that refuse to guess.
            </p>
          </div>
          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title} className="flex flex-col gap-3">
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#64748B]">{column.title}</span>
              <ul className="flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    {link.href.startsWith("#") ? (
                      <a
                        href={link.href}
                        onClick={(event) => scrollToAnchor(event, link.href)}
                        className="text-sm text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className="text-sm text-[#94A3B8] transition-colors hover:text-[#F8FAFC]">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mx-auto flex max-w-7xl justify-between gap-4 border-t border-white/5 px-5 py-6 text-xs text-[#64748B] md:px-8">
          <span className="tabular-nums">© 2026 Vanguard Treasury &amp; Spend OS</span>
          <span>All systems operational</span>
        </div>
      </footer>
    </>
  );
}
