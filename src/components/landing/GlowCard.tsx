"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "./SmoothScrollProvider";
import { type NavThemeMode } from "./types";

export type GlowAccent = "emerald" | "amber" | "sky" | "indigo" | "slate";

interface AccentConfig {
  darkSurface: string;
  darkBorder: string;
  lightSurface: string;
  lightBorder: string;
  darkHoverBorder: string;
  lightHoverBorder: string;
}

const ACCENT_MAP: Record<GlowAccent, AccentConfig> = {
  emerald: {
    darkSurface: "rgba(16, 185, 129, 0.14)",
    darkBorder: "rgba(52, 211, 153, 0.65)",
    lightSurface: "rgba(16, 185, 129, 0.09)",
    lightBorder: "rgba(5, 150, 105, 0.45)",
    darkHoverBorder: "hover:border-emerald-500/35",
    lightHoverBorder: "hover:border-emerald-600/35",
  },
  amber: {
    darkSurface: "rgba(245, 158, 11, 0.13)",
    darkBorder: "rgba(251, 191, 36, 0.65)",
    lightSurface: "rgba(245, 158, 11, 0.085)",
    lightBorder: "rgba(217, 119, 6, 0.45)",
    darkHoverBorder: "hover:border-amber-400/35",
    lightHoverBorder: "hover:border-amber-600/35",
  },
  sky: {
    darkSurface: "rgba(56, 189, 248, 0.13)",
    darkBorder: "rgba(56, 189, 248, 0.65)",
    lightSurface: "rgba(14, 165, 233, 0.085)",
    lightBorder: "rgba(2, 132, 199, 0.42)",
    darkHoverBorder: "hover:border-sky-400/35",
    lightHoverBorder: "hover:border-sky-600/35",
  },
  indigo: {
    darkSurface: "rgba(99, 102, 241, 0.14)",
    darkBorder: "rgba(129, 140, 248, 0.65)",
    lightSurface: "rgba(99, 102, 241, 0.085)",
    lightBorder: "rgba(79, 70, 229, 0.42)",
    darkHoverBorder: "hover:border-indigo-400/35",
    lightHoverBorder: "hover:border-indigo-600/35",
  },
  slate: {
    darkSurface: "rgba(148, 163, 184, 0.11)",
    darkBorder: "rgba(226, 232, 240, 0.45)",
    lightSurface: "rgba(15, 23, 42, 0.045)",
    lightBorder: "rgba(51, 65, 85, 0.35)",
    darkHoverBorder: "hover:border-white/25",
    lightHoverBorder: "hover:border-slate-300",
  },
};

const BORDER_MASK_STYLE: React.CSSProperties = {
  padding: "1px",
  WebkitMask:
    "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
  WebkitMaskComposite: "xor",
  mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
  maskComposite: "exclude",
};

export interface PointerGlowController<T extends HTMLElement = HTMLElement> {
  setContainerRef: (node: T | null) => void;
  onPointerMove: (e: React.PointerEvent<T>) => void;
  onPointerEnter: (e: React.PointerEvent<T>) => void;
  onPointerLeave: () => void;
}

/**
 * Tracks cursor coordinates smoothly in a requestAnimationFrame loop and updates
 * `--glow-x`, `--glow-y`, and `--glow-opacity` directly on the container DOM node
 * without triggering React re-renders.
 */
export function usePointerGlow<
  T extends HTMLElement = HTMLElement,
>(): PointerGlowController<T> {
  const containerNodeRef = useRef<T | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const reducedMotionRef = useRef<boolean>(prefersReducedMotion);

  const targetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const currentRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const activeRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion;
  }, [prefersReducedMotion]);

  const setContainerRef = useCallback((node: T | null) => {
    containerNodeRef.current = node;
  }, []);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopRaf();
    };
  }, [stopRaf]);

  const ensureRunning = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const el = containerNodeRef.current;
      if (!el) {
        rafRef.current = null;
        return;
      }

      const dx = targetRef.current.x - currentRef.current.x;
      const dy = targetRef.current.y - currentRef.current.y;

      if (reducedMotionRef.current) {
        currentRef.current.x = targetRef.current.x;
        currentRef.current.y = targetRef.current.y;
      } else {
        currentRef.current.x += dx * 0.22;
        currentRef.current.y += dy * 0.22;
      }

      el.style.setProperty("--glow-x", `${currentRef.current.x.toFixed(1)}px`);
      el.style.setProperty("--glow-y", `${currentRef.current.y.toFixed(1)}px`);

      const settled = Math.abs(dx) < 0.35 && Math.abs(dy) < 0.35;
      if (activeRef.current || !settled) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const updateTargetFromEvent = useCallback(
    (e: React.PointerEvent<T>, snap: boolean) => {
      const el = containerNodeRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      targetRef.current.x = x;
      targetRef.current.y = y;
      if (snap || reducedMotionRef.current) {
        currentRef.current.x = x;
        currentRef.current.y = y;
        el.style.setProperty("--glow-x", `${x.toFixed(1)}px`);
        el.style.setProperty("--glow-y", `${y.toFixed(1)}px`);
      }
    },
    [],
  );

  const onPointerEnter = useCallback(
    (e: React.PointerEvent<T>) => {
      if (e.pointerType === "touch") return;
      const el = containerNodeRef.current;
      if (!el) return;
      activeRef.current = true;
      updateTargetFromEvent(e, true);
      el.style.setProperty("--glow-opacity", "1");
      ensureRunning();
    },
    [ensureRunning, updateTargetFromEvent],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (e.pointerType === "touch") return;
      const el = containerNodeRef.current;
      if (!el) return;
      activeRef.current = true;
      updateTargetFromEvent(e, false);
      el.style.setProperty("--glow-opacity", "1");
      ensureRunning();
    },
    [ensureRunning, updateTargetFromEvent],
  );

  const onPointerLeave = useCallback(() => {
    const el = containerNodeRef.current;
    activeRef.current = false;
    if (el) {
      el.style.setProperty("--glow-opacity", "0");
    }
  }, []);

  return {
    setContainerRef,
    onPointerMove,
    onPointerEnter,
    onPointerLeave,
  };
}

export interface GlowCardProps {
  children: React.ReactNode;
  themeMode?: NavThemeMode;
  accent?: GlowAccent;
  accentHex?: string;
  spotlightRadius?: number;
  elevateOnHover?: boolean;
  className?: string;
  contentClassName?: string;
  as?: "div" | "article" | "section";
  style?: React.CSSProperties;
}

function hexToRgba(hex: string, alpha: number): string | null {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return null;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function GlowCard({
  children,
  themeMode = "dark",
  accent = "emerald",
  accentHex,
  spotlightRadius = 340,
  elevateOnHover = true,
  className = "",
  contentClassName = "",
  as = "div",
  style,
}: GlowCardProps) {
  const { setContainerRef, onPointerMove, onPointerEnter, onPointerLeave } =
    usePointerGlow<HTMLElement>();
  const isLight = themeMode === "light";
  const config = ACCENT_MAP[accent];

  const surfaceColor = accentHex
    ? (hexToRgba(accentHex, isLight ? 0.085 : 0.14) ??
      (isLight ? config.lightSurface : config.darkSurface))
    : isLight
      ? config.lightSurface
      : config.darkSurface;

  const borderColor = accentHex
    ? (hexToRgba(accentHex, isLight ? 0.45 : 0.65) ??
      (isLight ? config.lightBorder : config.darkBorder))
    : isLight
      ? config.lightBorder
      : config.darkBorder;

  const hoverBorderClass = isLight
    ? config.lightHoverBorder
    : config.darkHoverBorder;

  const liftClass = elevateOnHover
    ? "transition-[transform,border-color,box-shadow,background-color,color] duration-300 ease-out hover:-translate-y-0.5"
    : "transition-[border-color,box-shadow,background-color,color] duration-300 ease-out";

  const Component = as;

  return (
    <Component
      ref={setContainerRef}
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={
        {
          "--glow-x": "50%",
          "--glow-y": "50%",
          "--glow-opacity": "0",
          ...style,
        } as React.CSSProperties
      }
      className={`group/glow relative overflow-hidden ${hoverBorderClass} ${liftClass} ${className}`}
    >
      {/* Surface radial spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300 ease-out"
        style={{
          opacity: "var(--glow-opacity, 0)",
          background: `radial-gradient(${spotlightRadius}px circle at var(--glow-x, 50%) var(--glow-y, 50%), ${surfaceColor}, transparent 72%)`,
        }}
      />

      {/* Precision 1px hairline rim highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300 ease-out"
        style={{
          ...BORDER_MASK_STYLE,
          opacity: "var(--glow-opacity, 0)",
          background: `radial-gradient(${Math.round(spotlightRadius * 0.72)}px circle at var(--glow-x, 50%) var(--glow-y, 50%), ${borderColor}, transparent 70%)`,
        }}
      />

      {/* Card content */}
      <div className={`relative z-10 h-full ${contentClassName}`}>
        {children}
      </div>
    </Component>
  );
}

export interface GlowButtonSurfaceProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  themeMode?: NavThemeMode;
  accent?: GlowAccent;
  accentHex?: string;
  spotlightRadius?: number;
}

export function GlowButtonSurface({
  children,
  themeMode = "dark",
  accent = "emerald",
  accentHex,
  spotlightRadius = 300,
  className = "",
  style,
  type = "button",
  ...rest
}: GlowButtonSurfaceProps) {
  const { setContainerRef, onPointerMove, onPointerEnter, onPointerLeave } =
    usePointerGlow<HTMLButtonElement>();
  const isLight = themeMode === "light";
  const config = ACCENT_MAP[accent];

  const surfaceColor = accentHex
    ? (hexToRgba(accentHex, isLight ? 0.09 : 0.16) ??
      (isLight ? config.lightSurface : config.darkSurface))
    : isLight
      ? config.lightSurface
      : config.darkSurface;

  const borderColor = accentHex
    ? (hexToRgba(accentHex, isLight ? 0.5 : 0.72) ??
      (isLight ? config.lightBorder : config.darkBorder))
    : isLight
      ? config.lightBorder
      : config.darkBorder;

  return (
    <button
      ref={setContainerRef}
      type={type}
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={
        {
          "--glow-x": "50%",
          "--glow-y": "50%",
          "--glow-opacity": "0",
          ...style,
        } as React.CSSProperties
      }
      className={`group/glow relative overflow-hidden ${className}`}
      {...rest}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300 ease-out"
        style={{
          opacity: "var(--glow-opacity, 0)",
          background: `radial-gradient(${spotlightRadius}px circle at var(--glow-x, 50%) var(--glow-y, 50%), ${surfaceColor}, transparent 72%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300 ease-out"
        style={{
          ...BORDER_MASK_STYLE,
          opacity: "var(--glow-opacity, 0)",
          background: `radial-gradient(${Math.round(spotlightRadius * 0.7)}px circle at var(--glow-x, 50%) var(--glow-y, 50%), ${borderColor}, transparent 70%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </button>
  );
}
