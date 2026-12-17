"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Layers, ShieldCheck, Terminal } from "lucide-react";
import { GlowButtonSurface, GlowCard } from "./GlowCard";
import { usePrefersReducedMotion } from "./SmoothScrollProvider";
import { ARCHITECTURE_LAYERS, type NavThemeMode } from "./types";
import { useWebglSupport, WebglErrorBoundary } from "./webglUtils";

gsap.registerPlugin(ScrollTrigger);

const ArchitectureStackScene = dynamic(
  () =>
    import("./ArchitectureStackScene").then(
      (mod) => mod.ArchitectureStackScene,
    ),
  {
    ssr: false,
    loading: () => <StackLoadingPlaceholder />,
  },
);

function StackLoadingPlaceholder() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#0E1117]">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-white/15 border-t-emerald-400" />
      <span className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
        Loading 3D Architecture Stack...
      </span>
    </div>
  );
}

interface ArchitectureStack3DProps {
  themeMode?: NavThemeMode;
  onSceneReady?: () => void;
}

export function ArchitectureStack3D({
  themeMode = "dark",
  onSceneReady,
}: ArchitectureStack3DProps = {}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollProgressRef = useRef<number>(0.35);
  const lastActiveRef = useRef<number>(0);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isLight = themeMode === "light";

  const webglSupported = useWebglSupport();
  const webglReady = webglSupported === true && !webglFailed;

  useGSAP(
    () => {
      if (prefersReducedMotion || !sectionRef.current) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          end: "+=190%",
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          refreshPriority: 1,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
            const nextIdx = Math.min(
              ARCHITECTURE_LAYERS.length - 1,
              Math.floor(self.progress * ARCHITECTURE_LAYERS.length),
            );
            if (nextIdx !== lastActiveRef.current) {
              lastActiveRef.current = nextIdx;
              setActiveIndex(nextIdx);
            }
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] },
  );

  const handleSelectLayer = (idx: number) => {
    lastActiveRef.current = idx;
    setActiveIndex(idx);
    scrollProgressRef.current = idx / (ARCHITECTURE_LAYERS.length - 1);
  };

  const activeLayer =
    ARCHITECTURE_LAYERS[activeIndex] ?? ARCHITECTURE_LAYERS[0];

  return (
    <section
      id="platform"
      ref={sectionRef}
      className="relative scroll-mt-16 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <GlowCard
          themeMode="dark"
          accentHex={activeLayer.accentHex}
          spotlightRadius={520}
          elevateOnHover={false}
          className={`rounded-2xl border bg-[#0E1117] p-6 text-[#F8FAFC] transition-all duration-500 sm:p-8 lg:p-10 ${
            isLight
              ? "border-slate-300/90 shadow-[0_24px_72px_rgba(15,23,42,0.18)]"
              : "border-white/10 shadow-[0_28px_80px_rgba(0,0,0,0.65)]"
          }`}
        >
          {/* Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-emerald-400">
                <Layers className="h-3.5 w-3.5" />
                PLATFORM ARCHITECTURE
              </div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F8FAFC] sm:text-3xl">
                Four coordinated controls from bill intake to audit.
              </h2>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-[#94A3B8]">
              LAYER {activeLayer.indexLabel} / 04 · CLICK OR SCROLL TO INSPECT
            </span>
          </div>

          {/* 3D Canvas + Synchronized Descriptive Layers */}
          <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left: Dark R3F Exploded 3D Hardware Plates */}
            <div className="relative h-[370px] w-full overflow-hidden rounded-xl border border-white/10 bg-[#06070A] sm:h-[440px] lg:col-span-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                style={{
                  background: `radial-gradient(circle at 50% 45%, ${activeLayer.accentHex}22, transparent 68%)`,
                }}
              />

              {/* Top active layer badge */}
              <div className="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded border border-white/10 bg-[#0E1117]/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#F8FAFC] backdrop-blur-sm">
                <Terminal className="h-3 w-3 text-emerald-400" />
                <span className="tabular-nums">
                  {activeLayer.indexLabel} · {activeLayer.title}
                </span>
              </div>

              {webglSupported === null ? (
                <StackLoadingPlaceholder />
              ) : webglReady ? (
                <WebglErrorBoundary onError={() => setWebglFailed(true)}>
                  <ArchitectureStackScene
                    scrollProgressRef={scrollProgressRef}
                    activeIndex={activeIndex}
                    onSelectIndex={handleSelectLayer}
                    reducedMotion={prefersReducedMotion}
                    onContextLost={() => setWebglFailed(true)}
                    onReady={onSceneReady}
                  />
                </WebglErrorBoundary>
              ) : (
                <div className="flex h-full flex-col justify-center gap-2.5 p-6">
                  {ARCHITECTURE_LAYERS.map((layer, idx) => (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => handleSelectLayer(idx)}
                      className={`rounded border px-4 py-3 text-left font-mono text-xs tabular-nums transition-colors ${
                        idx === activeIndex
                          ? "border-emerald-500/45 bg-emerald-500/10 text-emerald-300"
                          : "border-white/10 bg-[#0E1117] text-[#94A3B8] hover:border-white/25 hover:text-[#F8FAFC]"
                      }`}
                    >
                      {layer.indexLabel} · {layer.title}
                    </button>
                  ))}
                </div>
              )}

              {/* Bottom sample telemetry bar */}
              <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2 rounded border border-white/10 bg-[#0E1117]/95 px-3 py-2 font-mono text-[11px] tabular-nums text-emerald-300 backdrop-blur-sm">
                <span className="truncate">{activeLayer.sampleCode}</span>
                <span
                  className="h-2 w-2 shrink-0 rounded-full transition-colors duration-300"
                  style={{ backgroundColor: activeLayer.accentHex }}
                />
              </div>
            </div>

            {/* Right: 4 Pointer-Reactive High-Contrast Dark Layer Cards */}
            <div className="space-y-3 lg:col-span-6">
              {ARCHITECTURE_LAYERS.map((layer, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <GlowButtonSurface
                    key={layer.id}
                    themeMode="dark"
                    accentHex={layer.accentHex}
                    spotlightRadius={280}
                    onClick={() => handleSelectLayer(idx)}
                    aria-pressed={isActive}
                    className={`w-full rounded-xl border p-4 text-left transition-all duration-200 ${
                      isActive
                        ? "-translate-y-0.5 border-white/25 bg-[#141924] shadow-[0_10px_32px_rgba(0,0,0,0.45)]"
                        : "border-white/10 bg-[#06070A]/80 opacity-85 hover:-translate-y-0.5 hover:border-white/20 hover:bg-[#0E1117] hover:opacity-100"
                    }`}
                    style={
                      isActive
                        ? {
                            borderColor: `${layer.accentHex}88`,
                            boxShadow: `0 0 32px ${layer.accentHex}1F`,
                          }
                        : undefined
                    }
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded border font-mono text-[11px] font-semibold tabular-nums transition-colors ${
                            isActive
                              ? "border-white/25 bg-[#06070A]"
                              : "border-white/10 bg-[#0E1117] text-[#94A3B8]"
                          }`}
                          style={isActive ? { color: layer.accentHex } : undefined}
                        >
                          {layer.indexLabel}
                        </span>
                        <span className="text-sm font-semibold text-[#F8FAFC]">
                          {layer.title}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#06070A] px-2 py-0.5 font-mono text-[10px] tabular-nums text-[#94A3B8]">
                        <ShieldCheck
                          className="h-3 w-3 transition-colors"
                          style={{
                            color: isActive ? layer.accentHex : "#34d399",
                          }}
                        />
                        {layer.invariant}
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                      {layer.description}
                    </p>
                  </GlowButtonSurface>
                );
              })}
            </div>
          </div>
        </GlowCard>
      </div>
    </section>
  );
}
