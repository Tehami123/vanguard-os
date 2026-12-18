"use client";

import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import { useLenis } from "lenis/react";
import { ArrowUpRight } from "lucide-react";

const NAV_LINKS = [
  { label: "Network", href: "#network" },
  { label: "Treasury", href: "#treasury" },
  { label: "Workflow", href: "#workflow" },
  { label: "ROI", href: "#roi" },
] as const;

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

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const scrollToAnchor = useAnchorScroll();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-500 ${
        scrolled ? "border-white/10 bg-[#050608]/75 backdrop-blur-xl" : "border-transparent bg-transparent"
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 md:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-[#F8FAFC]">
          <span aria-hidden="true" className="relative flex size-7 items-center justify-center rounded-lg border border-white/15 bg-gradient-to-b from-[#1E2530] to-[#0C0F16]">
            <span className="size-2 rounded-full bg-[#10B981] shadow-[0_0_12px_#10B981]" />
          </span>
          <span className="text-sm font-semibold tracking-tight">
            Vanguard <span className="text-[#94A3B8]">OS</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={(event) => scrollToAnchor(event, link.href)}
                className="rounded-full px-4 py-2 text-sm text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <Link
          href="/ap-reconciliation"
          className="group inline-flex items-center gap-1.5 rounded-full bg-[#F8FAFC] px-4 py-2 text-sm font-medium text-[#050608] transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050608]"
        >
          Launch Demo Workspace
          <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </nav>
    </header>
  );
}
