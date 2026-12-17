"use client";

import React, { useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Layers, ShieldCheck, Terminal } from "lucide-react";
import { usePrefersReducedMotion } from "./SmoothScrollProvider";
import { ARCHITECTURE_LAYERS, type NavThemeMode } from "./types";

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
    <div className="flex h-full w-full flex-col items-center justify-center gap-2">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-400/30 border-t-emerald-500" />
      <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
        Loading 3D Architecture Stack...
      </span>
    </div>
  );
}

interface StackErrorBoundaryProps {
  onError: () => void;
  children: React.ReactNode;
}

interface StackErrorBoundaryState {
  hasError: boolean;
}

class StackErrorBoundary extends React.Component<
  StackErrorBoundaryProps,
  StackErrorBoundaryState
> {
  constructor(props: StackErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): StackErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

let cachedWebglSupport: boolean | null = null;

function getClientWebglSnapshot(): boolean | null {
  if (typeof window === "undefined") return null;
  if (cachedWebglSupport !== null) return cachedWebglSupport;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ??
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    cachedWebglSupport = gl !== null;
  } catch {
    cachedWebglSupport = false;
  }
  return cachedWebglSupport;
}

function getServerWebglSnapshot(): boolean | null {
  return null;
}

function subscribeNoop(): () => void {
  return () => {};
}

interface ArchitectureStack3DProps {
  themeMode?: NavThemeMode;
  onSceneReady?: () => void;
}

export function ArchitectureStack3D({
  themeMode = "light",
  onSceneReady,
}: ArchitectureStack3DProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollProgressRef = useRef<number>(0.35);
  const lastActiveRef = useRef<number>(0);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  const webglSupported = useSyncExternalStore(
    subscribeNoop,
    getClientWebglSnapshot,
    getServerWebglSnapshot,
  );
  const webglReady = webglSupported === true && !webglFailed;
  const isLight = themeMode === "light";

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
        <div
          className={`rounded-2xl border p-6 transition-colors duration-300 sm:p-8 lg:p-10 ${
            isLight
              ? "border-slate-200 bg-white text-slate-950 shadow-[0_24px_70px_rgba(15,23,42,0.07)]"
              : "border-white/10 bg-[#090B0E] text-zinc-100 shadow-2xl"
          }`}
        >
          {/* Header */}
          <div
            className={`flex flex-col justify-between gap-4 border-b pb-6 transition-colors duration-300 md:flex-row md:items-end ${
              isLight ? "border-slate-200" : "border-white/10"
            }`}
          >
            <div>
              <div
                className={`inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest ${
                  isLight ? "text-emerald-700" : "text-emerald-400"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                PINNED 4-LAYER SYSTEM ARCHITECTURE
              </div>
              <h2
                className={`mt-2 text-2xl font-semibold tracking-tight sm:text-3xl ${
                  isLight ? "text-slate-950" : "text-zinc-50"
                }`}
              >
                Scroll to explode the deterministic treasury stack.
              </h2>
            </div>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                isLight ? "text-slate-500" : "text-zinc-400"
              }`}
            >
              LAYER {activeLayer.indexLabel} / 04 · CLICK OR SCROLL TO INSPECT
            </span>
          </div>

          {/* 3D Canvas + Synchronized Descriptive Layers */}
          <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left: R3F Exploded 3D Hardware Plates */}
            <div
              className={`relative h-[370px] w-full overflow-hidden rounded-xl border transition-colors duration-300 sm:h-[440px] lg:col-span-6 ${
                isLight
                  ? "border-slate-200 bg-[#F8FAFC]"
                  : "border-white/10 bg-[#050608]"
              }`}
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 ${
                  isLight
                    ? "bg-[radial-gradient(circle_at_50%_45%,rgba(15,23,42,0.045),transparent_70%)]"
                    : "bg-[radial-gradient(circle_at_50%_45%,rgba(16,185,129,0.1),transparent_65%)]"
                }`}
              />

              {/* Top active layer badge */}
              <div
                className={`pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider backdrop-blur-sm transition-colors duration-300 ${
                  isLight
                    ? "border-slate-200 bg-white/90 text-slate-800 shadow-sm"
                    : "border-white/10 bg-[#050608]/85 text-zinc-300"
                }`}
              >
                <Terminal
                  className={`h-3 w-3 ${
                    isLight ? "text-emerald-600" : "text-emerald-400"
                  }`}
                />
                <span className="tabular-nums">
                  {activeLayer.indexLabel} · {activeLayer.title}
                </span>
              </div>

              {webglSupported === null ? (
                <StackLoadingPlaceholder />
              ) : webglReady ? (
                <StackErrorBoundary onError={() => setWebglFailed(true)}>
                  <ArchitectureStackScene
                    scrollProgressRef={scrollProgressRef}
                    activeIndex={activeIndex}
                    themeMode={themeMode}
                    onSelectIndex={handleSelectLayer}
                    onContextLost={() => setWebglFailed(true)}
                    onReady={onSceneReady}
                  />
                </StackErrorBoundary>
              ) : (
                <div className="flex h-full flex-col justify-center gap-2.5 p-6">
                  {ARCHITECTURE_LAYERS.map((layer, idx) => (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => handleSelectLayer(idx)}
                      className={`rounded border px-4 py-3 text-left font-mono text-xs tabular-nums transition-colors ${
                        idx === activeIndex
                          ? isLight
                            ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                            : "border-emerald-500/45 bg-emerald-500/10 text-emerald-300"
                          : isLight
                            ? "border-slate-200 bg-white text-slate-600"
                            : "border-white/10 bg-white/[0.02] text-zinc-400"
                      }`}
                    >
                      {layer.indexLabel} · {layer.title}
                    </button>
                  ))}
                </div>
              )}

              {/* Bottom sample telemetry bar */}
              <div
                className={`pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2 rounded border px-3 py-2 font-mono text-[11px] tabular-nums backdrop-blur-sm transition-colors duration-300 ${
                  isLight
                    ? "border-slate-200 bg-white/92 text-slate-900 shadow-sm"
                    : "border-white/10 bg-[#050608]/90 text-emerald-300"
                }`}
              >
                <span className="truncate">{activeLayer.sampleCode}</span>
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: activeLayer.accentHex }}
                />
              </div>
            </div>

            {/* Right: 4 Theme-Matched Layer Cards */}
            <div className="space-y-3 lg:col-span-6">
              {ARCHITECTURE_LAYERS.map((layer, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => handleSelectLayer(idx)}
                    className={`w-full rounded-xl border p-4 text-left transition-all duration-200 ${
                      isLight
                        ? isActive
                          ? "-translate-y-0.5 border-emerald-600/55 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.08)]"
                          : "border-slate-200 bg-slate-50/75 opacity-80 hover:border-slate-300 hover:bg-white hover:opacity-100"
                        : isActive
                          ? "-translate-y-0.5 border-emerald-500/45 bg-[#11141A] shadow-[0_0_28px_rgba(16,185,129,0.08)]"
                          : "border-white/10 bg-white/[0.02] opacity-75 hover:border-white/20 hover:opacity-100"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded border font-mono text-[11px] font-semibold tabular-nums transition-colors ${
                            isLight
                              ? isActive
                                ? "border-slate-300 bg-slate-950 text-white"
                                : "border-slate-200 bg-white text-slate-500"
                              : isActive
                                ? "border-white/20 bg-[#050608]"
                                : "border-white/15 bg-transparent text-zinc-400"
                          }`}
                          style={
                            !isLight && isActive
                              ? { color: layer.accentHex }
                              : undefined
                          }
                        >
                          {layer.indexLabel}
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            isLight ? "text-slate-950" : "text-zinc-100"
                          }`}
                        >
                          {layer.title}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                          isLight
                            ? "border-slate-200 bg-slate-100 text-slate-700"
                            : "border-white/10 bg-[#050608] text-zinc-400"
                        }`}
                      >
                        <ShieldCheck
                          className={`h-3 w-3 ${
                            isLight ? "text-emerald-600" : "text-emerald-400"
                          }`}
                        />
                        {layer.invariant}
                      </span>
                    </div>

                    <p
                      className={`mt-2 text-xs leading-relaxed ${
                        isLight ? "text-slate-600" : "text-zinc-400"
                      }`}
                    >
                      {layer.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
