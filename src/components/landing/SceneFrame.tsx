"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "./SmoothScrollProvider";
import { WebglErrorBoundary, useWebglSupport } from "./webglUtils";

export interface SceneRenderState {
  active: boolean;
  reducedMotion: boolean;
}

interface SceneFrameProps {
  label: string;
  className?: string;
  fallback: ReactNode;
  children: (state: SceneRenderState) => ReactNode;
}

export function SceneFrame({ label, className, fallback, children }: SceneFrameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const supportsWebgl = useWebglSupport();
  const reducedMotion = usePrefersReducedMotion();
  const [inView, setInView] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setHasEntered(true);
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const canRender = supportsWebgl === true && !failed && hasEntered;
  const positionClass = className?.includes("absolute") ? "" : "relative ";

  return (
    <div ref={containerRef} role="img" aria-label={label} className={`${positionClass}${className ?? ""}`}>
      {canRender ? (
        <WebglErrorBoundary onError={() => setFailed(true)}>
          {children({ active: inView, reducedMotion })}
        </WebglErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
