"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Radio } from "lucide-react";
import { CURRENCY_ACCOUNTS, TREASURY_HUBS, integerFormat, usdCompact, type HubId } from "./data";
import type { GlobeInteraction } from "./OrbitalGlobeScene";
import { SceneFrame } from "./SceneFrame";
import { useAnchorScroll } from "./LandingNavbar";

const OrbitalGlobeScene = dynamic(
  () => import("./OrbitalGlobeScene").then((mod) => mod.OrbitalGlobeScene),
  { ssr: false, loading: () => <GlobeFallback /> },
);

function GlobeFallback() {
  return (
    <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
      <div className="relative aspect-square w-[58%] rounded-full border border-white/[0.08] bg-[radial-gradient(circle_at_35%_30%,#1E2530,#0B0F17_55%,#05070B)] shadow-[0_0_80px_-10px_rgba(6,182,212,0.35)]">
        <div className="absolute -inset-[18%] rounded-full border border-[#06B6D4]/20 [transform:rotateX(70deg)]" />
        <div className="absolute -inset-[30%] rounded-full border border-white/[0.08] [transform:rotateX(74deg)_rotateZ(20deg)]" />
      </div>
    </div>
  );
}

const TELEMETRY = [
  { value: "$4.2B+", label: "Volume", dot: "bg-[#06B6D4]" },
  { value: "99.4%", label: "Matched", dot: "bg-[#10B981]" },
  { value: `${CURRENCY_ACCOUNTS.length}`, label: "Currencies", dot: "bg-[#CBD5E1]" },
] as const;

export function HeroSection() {
  const [activeHub, setActiveHub] = useState<HubId>("LDN");
  const [focusToken, setFocusToken] = useState(0);
  const interactionRef = useRef<GlobeInteraction>({ dragVelocity: 0, lastInteraction: 0 });
  const dragState = useRef<{ dragging: boolean; lastX: number }>({ dragging: false, lastX: 0 });
  const scrollToAnchor = useAnchorScroll();

  const hub = TREASURY_HUBS.find((entry) => entry.id === activeHub) ?? TREASURY_HUBS[0];

  const handleHubHover = useCallback((id: HubId) => {
    interactionRef.current.lastInteraction = performance.now();
    setActiveHub(id);
  }, []);

  const selectHub = useCallback((id: HubId) => {
    interactionRef.current.lastInteraction = performance.now();
    setActiveHub(id);
    setFocusToken((token) => token + 1);
  }, []);

  useEffect(() => {
    const release = () => {
      dragState.current.dragging = false;
    };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    dragState.current = { dragging: true, lastX: event.clientX };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.dragging) return;
    const dx = event.clientX - dragState.current.lastX;
    dragState.current.lastX = event.clientX;
    interactionRef.current.dragVelocity = dx * 0.006;
    interactionRef.current.lastInteraction = performance.now();
  };

  return (
    <section id="network" aria-labelledby="hero-title" className="relative scroll-mt-20 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_40%,rgba(6,182,212,0.10),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(40%_40%_at_15%_20%,rgba(148,163,184,0.06),transparent_70%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-10 md:px-8 md:pt-16 lg:grid-cols-[1fr_1.1fr] lg:gap-6 lg:pb-24">
        <div className="flex flex-col items-start gap-7">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#0B0F17]/80 px-3 py-1.5 text-xs text-[#94A3B8] backdrop-blur"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#10B981] opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-[#10B981]" />
            </span>
            Treasury &amp; Spend OS
          </motion.span>

          <motion.h1
            id="hero-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="text-balance text-5xl font-semibold leading-[1.02] tracking-tight text-[#F8FAFC] md:text-6xl xl:text-7xl"
          >
            Control every dollar{" "}
            <span className="bg-gradient-to-b from-[#F8FAFC] to-[#94A3B8] bg-clip-text text-transparent">before it leaves.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-lg text-pretty text-lg leading-relaxed text-[#94A3B8]"
          >
            Spend, invoice matching, and global treasury, verified before release.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-3"
          >
            <Link
              href="/ap-reconciliation"
              className="group inline-flex items-center gap-2 rounded-full bg-[#F8FAFC] px-6 py-3 text-sm font-medium text-[#05070B] shadow-[0_0_40px_-8px_rgba(248,250,252,0.5)] transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070B]"
            >
              Launch Demo Workspace
              <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#treasury"
              onClick={(event) => scrollToAnchor(event, "#treasury")}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-6 py-3 text-sm font-medium text-[#F8FAFC] transition-colors hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
            >
              Explore Platform
            </a>
          </motion.div>

          <motion.dl
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Live platform telemetry"
            className="mt-2 grid w-full max-w-lg grid-cols-3 divide-x divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-[#0B0F17]/70 backdrop-blur-xl"
          >
            {TELEMETRY.map((item) => (
              <div key={item.label} className="flex flex-col gap-1 px-4 py-3.5">
                <dt className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-[#64748B]">
                  <span aria-hidden="true" className={`size-1.5 rounded-full ${item.dot}`} />
                  {item.label}
                </dt>
                <dd className="font-mono text-lg font-medium tabular-nums text-[#F8FAFC] md:text-xl">{item.value}</dd>
              </div>
            ))}
          </motion.dl>
        </div>

        <div className="relative">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            className="relative aspect-square w-full cursor-grab select-none active:cursor-grabbing"
          >
            <SceneFrame
              label="Interactive globe showing live treasury routes between New York, London, Frankfurt, Dubai, Karachi and Singapore"
              className="absolute inset-0"
              fallback={<GlobeFallback />}
            >
              {({ active, reducedMotion }) => (
                <OrbitalGlobeScene
                  active={active}
                  reducedMotion={reducedMotion}
                  activeHub={activeHub}
                  focusToken={focusToken}
                  interactionRef={interactionRef}
                  onHubHover={handleHubHover}
                />
              )}
            </SceneFrame>

            <div
              aria-live="polite"
              className="pointer-events-none absolute bottom-2 left-0 w-56 rounded-2xl sm:w-60 border border-white/[0.08] bg-[#0B0F17]/75 p-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl md:left-6"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[#06B6D4]">
                  <Radio aria-hidden="true" className="size-3" />
                  Live hub
                </span>
                <span className="font-mono text-[11px] tabular-nums text-[#94A3B8]">{hub.latencyMs}ms</span>
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={hub.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="mt-3 flex flex-col gap-3"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-medium text-[#F8FAFC]">{hub.city}</span>
                    <span className="font-mono text-xs text-[#94A3B8]">
                      {hub.id} · {hub.currency}
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="text-[11px] text-[#94A3B8]">Available liquidity</span>
                      <span className="font-mono text-xl tabular-nums text-[#F8FAFC]">{usdCompact.format(hub.liquidityUsd)}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[11px] text-[#94A3B8]">Settled today</span>
                      <span className="font-mono text-sm tabular-nums text-[#10B981]">{integerFormat.format(hub.settledToday)}</span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div role="group" aria-label="Select a treasury hub" className="mt-4 flex flex-wrap justify-center gap-2">
            {TREASURY_HUBS.map((entry) => {
              const isActive = entry.id === activeHub;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => selectHub(entry.id)}
                  aria-pressed={isActive}
                  className={`rounded-full border px-3 py-1.5 font-mono text-xs tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                    isActive
                      ? "border-[#10B981]/40 bg-[#10B981]/10 text-[#6EE7B7]"
                      : "border-white/[0.08] bg-[#0B0F17]/60 text-[#94A3B8] hover:border-white/20 hover:text-[#F8FAFC]"
                  }`}
                >
                  {entry.id}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
