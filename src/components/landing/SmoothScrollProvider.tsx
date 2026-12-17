"use client";

import { useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ReactLenis, type LenisRef } from "lenis/react";

gsap.registerPlugin(ScrollTrigger);

let cachedReducedMotion: boolean | null = null;

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const handler = () => {
    cachedReducedMotion = media.matches;
    callback();
  };
  media.addEventListener("change", handler);
  return () => media.removeEventListener("change", handler);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedReducedMotion === null) {
    cachedReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  }
  return cachedReducedMotion;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
}

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<LenisRef | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (prefersReducedMotion) return;

      const update = (time: number) => {
        lenisRef.current?.lenis?.raf(time * 1000);
      };

      gsap.ticker.add(update);
      gsap.ticker.lagSmoothing(0);

      const lenis = lenisRef.current?.lenis;
      const handleScroll = () => {
        ScrollTrigger.update();
      };

      if (lenis) {
        lenis.on("scroll", handleScroll);
      }

      return () => {
        gsap.ticker.remove(update);
        if (lenis) {
          lenis.off("scroll", handleScroll);
        }
      };
    },
    { dependencies: [prefersReducedMotion] },
  );

  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      ref={lenisRef}
      root
      options={{
        autoRaf: false,
        lerp: 0.085,
        smoothWheel: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
