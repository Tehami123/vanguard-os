"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { Globe2, Move3d, Zap } from "lucide-react";
import { GlowCard } from "./GlowCard";
import { usePrefersReducedMotion } from "./SmoothScrollProvider";
import { formatCompactUsdMinor, GLOBE_CITIES, type NavThemeMode } from "./types";
import { useWebglSupport, WebglErrorBoundary } from "./webglUtils";

const TreasuryGlobeScene = dynamic(
  () =>
    import("./TreasuryGlobeScene").then((mod) => mod.TreasuryGlobeScene),
  {
    ssr: false,
    loading: () => <GlobeLoadingPlaceholder />,
  },
);

function GlobeLoadingPlaceholder() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2.5">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-emerald-400" />
      <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
        Initializing Global Treasury Mesh...
      </span>
    </div>
  );
}

function GlobeFallback({
  selectedCityId,
  onSelectCity,
}: {
  selectedCityId: string;
  onSelectCity: (cityId: string) => void;
}) {
  return (
    <div className="flex h-full w-full flex-col justify-center gap-3 p-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-emerald-400">
          <Globe2 className="h-3.5 w-3.5" />
          Global Settlement Corridors (2D Safe Mode)
        </span>
        <span className="font-mono text-[10px] text-zinc-500">
          WebGL Unavailable
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {GLOBE_CITIES.map((city) => {
          const active = city.id === selectedCityId;
          return (
            <button
              key={city.id}
              type="button"
              onClick={() => onSelectCity(city.id)}
              className={`rounded border p-3 text-left transition-colors ${
                active
                  ? "border-emerald-500/50 bg-[#0F141D]"
                  : "border-white/10 bg-[#090B10] hover:border-white/25"
              }`}
            >
              <div className="font-mono text-xs font-semibold text-zinc-100">
                {city.city}
              </div>
              <div className="mt-1 font-mono text-[10px] tabular-nums text-emerald-400">
                {city.currency} · {city.settlementSpeed}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface TreasuryGlobeProps {
  themeMode?: NavThemeMode;
  onSceneReady?: () => void;
}

export function TreasuryGlobe({
  themeMode = "dark",
  onSceneReady,
}: TreasuryGlobeProps) {
  const [selectedCityId, setSelectedCityId] = useState<string>("nyc");
  const [hoveredCityId, setHoveredCityId] = useState<string | null>(null);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const calloutRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isLight = themeMode === "light";

  const webglSupported = useWebglSupport();
  const webglReady = webglSupported === true && !webglFailed;

  const activeCityId = hoveredCityId ?? selectedCityId;
  const activeCity =
    GLOBE_CITIES.find((c) => c.id === activeCityId) ?? GLOBE_CITIES[0];

  return (
    <GlowCard
      themeMode="dark"
      accent="emerald"
      spotlightRadius={420}
      elevateOnHover={false}
      className={`rounded-2xl border text-zinc-100 transition-all duration-500 ${
        isLight
          ? "border-slate-300/90 bg-[#0B111C] shadow-[0_24px_70px_rgba(15,23,42,0.22)]"
          : "border-white/10 bg-[#090B10] shadow-[0_30px_90px_rgba(0,0,0,0.7)]"
      }`}
      contentClassName="flex flex-col"
    >
      {/* Subtle studio top radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(16,185,129,0.14),transparent_66%)]"
      />

      {/* Top HUD Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-zinc-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
          GLOBAL SETTLEMENT MESH · 6 CORRIDORS
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
          <Move3d className="h-3.5 w-3.5 text-zinc-400" />
          Drag Globe · Hover or Click Node
        </div>
      </div>

      {/* Interactive 3D Canvas + Projected Pure-DOM Callout */}
      <div className="relative h-[360px] w-full sm:h-[410px]">
        {webglSupported === null ? (
          <GlobeLoadingPlaceholder />
        ) : webglReady ? (
          <WebglErrorBoundary onError={() => setWebglFailed(true)}>
            <TreasuryGlobeScene
              selectedCityId={selectedCityId}
              onSelectCity={setSelectedCityId}
              onHoverCity={setHoveredCityId}
              calloutRef={calloutRef}
              themeMode={themeMode}
              reducedMotion={prefersReducedMotion}
              onContextLost={() => setWebglFailed(true)}
              onReady={onSceneReady}
            />
          </WebglErrorBoundary>
        ) : (
          <GlobeFallback
            selectedCityId={selectedCityId}
            onSelectCity={setSelectedCityId}
          />
        )}

        {/* Pure HTML/DOM projected node callout — zero nested React roots inside R3F */}
        {webglReady && (
          <div
            ref={calloutRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded border border-emerald-500/45 bg-[#050608]/90 px-2.5 py-1 font-mono text-[10px] font-medium tabular-nums text-emerald-300 shadow-lg backdrop-blur-sm transition-opacity duration-150"
            style={{ opacity: 0 }}
          >
            {activeCity.city} · {activeCity.currency} ({activeCity.settlementSpeed})
          </div>
        )}

        {/* Floating Live Corridor Readout HUD */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCity.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="pointer-events-auto rounded-lg border border-white/15 bg-[#050608]/92 p-3.5 backdrop-blur-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="rounded border border-emerald-500/35 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
                    {activeCity.currency}
                  </span>
                  <span className="text-sm font-semibold text-zinc-100">
                    {activeCity.city} Liquidity Node
                  </span>
                  <span className="hidden font-mono text-[11px] text-zinc-500 sm:inline">
                    · {activeCity.primaryPair}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-emerald-400">
                  <Zap className="h-3 w-3" />
                  Settlement {activeCity.settlementSpeed}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-3">
                <div>
                  <div className="font-mono text-[10px] uppercase text-zinc-500">
                    Corridor Volume
                  </div>
                  <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-100">
                    {formatCompactUsdMinor(activeCity.corridorVolumeMinor)} / yr
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-zinc-500">
                    FX Spread Saved
                  </div>
                  <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-emerald-400">
                    {activeCity.fxSpreadSavedBps} bps
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-zinc-500">
                    Daily Cleared
                  </div>
                  <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-200">
                    {activeCity.dailyTxCount.toLocaleString("en-US")} tx
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* City Corridor Quick-Select Strip */}
      <div className="relative z-10 flex flex-wrap gap-1.5 border-t border-white/10 bg-[#050608]/90 px-3 py-2.5">
        {GLOBE_CITIES.map((city) => {
          const isSelected = city.id === activeCity.id;
          return (
            <button
              key={city.id}
              type="button"
              onClick={() => setSelectedCityId(city.id)}
              onMouseEnter={() => setHoveredCityId(city.id)}
              onMouseLeave={() => setHoveredCityId(null)}
              className={`rounded border px-2 py-1 font-mono text-[10px] tabular-nums transition-colors ${
                isSelected
                  ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-300"
                  : "border-white/10 bg-white/[0.02] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
              }`}
            >
              {city.city} · {city.currency}
            </button>
          );
        })}
      </div>
    </GlowCard>
  );
}
