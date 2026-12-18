"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "./SmoothScrollProvider";

const DAMPING = 0.12;

export function AmbientGlow() {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const finePointer = window.matchMedia("(pointer: fine)");
    if (!finePointer.matches) return;

    const target = { x: window.innerWidth * 0.7, y: window.innerHeight * 0.3 };
    const current = { ...target };
    let frame = 0;

    const paint = () => {
      layer.style.setProperty("--cx", `${current.x.toFixed(1)}px`);
      layer.style.setProperty("--cy", `${current.y.toFixed(1)}px`);
    };

    const tick = () => {
      const factor = reducedMotion ? 1 : DAMPING;
      current.x += (target.x - current.x) * factor;
      current.y += (target.y - current.y) * factor;
      paint();
      const settled = Math.abs(target.x - current.x) < 0.3 && Math.abs(target.y - current.y) < 0.3;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target.x = event.clientX;
      target.y = event.clientY;
      layer.dataset.active = "true";
      schedule();
    };

    const onLeave = (event: MouseEvent) => {
      if (event.relatedTarget === null) layer.dataset.active = "false";
    };

    paint();
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseout", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseout", onLeave);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      data-active="false"
      className="pointer-events-none fixed inset-0 z-0 opacity-0 transition-opacity duration-700 ease-out data-[active=true]:opacity-100"
    >
      <div className="absolute inset-0 bg-[radial-gradient(520px_circle_at_var(--cx)_var(--cy),rgba(6,182,212,0.07),rgba(16,185,129,0.03)_40%,transparent_70%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(248,250,252,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(248,250,252,0.05)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(280px_circle_at_var(--cx)_var(--cy),black,transparent_75%)]" />
    </div>
  );
}
