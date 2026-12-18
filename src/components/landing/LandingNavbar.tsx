"use client";

import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import { useLenis } from "lenis/react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const NAV_LINKS = [
  { label: "Network", href: "#network" },
  { label: "Treasury", href: "#treasury" },
  { label: "Workflow", href: "#workflow" },
  { label: "ROI", href: "#roi" },
] as const;

type NavHref = (typeof NAV_LINKS)[number]["href"];

const SECTION_TO_NAV: Record<string, NavHref> = {
  network: "#network",
  treasury: "#treasury",
  reconciliation: "#treasury",
  workflow: "#workflow",
  roi: "#roi",
};

export function useAnchorScroll() {
  const lenis = useLenis();
  return (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("#")) return;
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    if (lenis) {
      lenis.scrollTo(href, { offset: -72, duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.history.replaceState(null, "", href);
  };
}

function useActiveSection(): NavHref {
  const [active, setActive] = useState<NavHref>("#network");

  useEffect(() => {
    const sections = Object.keys(SECTION_TO_NAV)
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => node !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const mapped = SECTION_TO_NAV[entry.target.id];
          if (entry.isIntersecting && mapped) setActive(mapped);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return active;
}

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const scrollToAnchor = useAnchorScroll();
  const activeHref = useActiveSection();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color] duration-500 ${
        scrolled ? "border-white/[0.08] bg-[#05070B]/75 backdrop-blur-xl" : "border-transparent bg-transparent"
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-[#F8FAFC]">
          <span aria-hidden="true" className="relative flex size-7 items-center justify-center rounded-lg border border-white/15 bg-gradient-to-b from-[#1E2530] to-[#0B0F17]">
            <span className="size-2 rounded-full bg-[#10B981] shadow-[0_0_12px_#10B981]" />
          </span>
          <span className="text-sm font-semibold tracking-tight">
            Vanguard <span className="text-[#94A3B8]">OS</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 rounded-full border border-white/[0.06] bg-[#0B0F17]/50 p-1 backdrop-blur md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = link.href === activeHref;
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(event) => scrollToAnchor(event, link.href)}
                  className={`relative block rounded-full px-4 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                    isActive ? "text-[#F8FAFC]" : "text-[#94A3B8] hover:text-[#F8FAFC]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full border border-white/[0.08] bg-white/[0.06] shadow-[inset_0_1px_0_rgba(248,250,252,0.06)]"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                  <span className="relative">{link.label}</span>
                </a>
              </li>
            );
          })}
        </ul>

        <Link
          href="/ap-reconciliation"
          className="group inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#F8FAFC] px-4 py-2 text-sm font-medium text-[#05070B] transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070B]"
        >
          <span className="sm:hidden">Launch Demo</span>
          <span className="hidden sm:inline">Launch Demo Workspace</span>
          <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </nav>
    </header>
  );
}
