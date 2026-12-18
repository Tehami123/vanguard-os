"use client";

import { useCallback, useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { motion } from "framer-motion";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  glow?: "emerald" | "cyan" | "silver";
}

const GLOW_COLORS: Record<NonNullable<SpotlightCardProps["glow"]>, string> = {
  emerald: "rgba(16,185,129,0.16)",
  cyan: "rgba(6,182,212,0.16)",
  silver: "rgba(226,232,240,0.10)",
};

export function SpotlightCard({ children, className, glow = "silver" }: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const tick = useCallback(() => {
    const node = cardRef.current;
    if (!node) return;
    current.current.x += (target.current.x - current.current.x) * 0.18;
    current.current.y += (target.current.y - current.current.y) * 0.18;
    node.style.setProperty("--mx", `${current.current.x.toFixed(1)}px`);
    node.style.setProperty("--my", `${current.current.y.toFixed(1)}px`);
    const settled =
      Math.abs(target.current.x - current.current.x) < 0.3 && Math.abs(target.current.y - current.current.y) < 0.3;
    frame.current = settled ? 0 : requestAnimationFrame(tick);
  }, []);

  const track = useCallback(
    (event: PointerEvent<HTMLDivElement>, snap: boolean) => {
      const node = cardRef.current;
      if (!node || event.pointerType !== "mouse") return;
      const rect = node.getBoundingClientRect();
      target.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (snap) current.current = { ...target.current };
      if (!frame.current) frame.current = requestAnimationFrame(tick);
    },
    [tick],
  );

  return (
    <div
      ref={cardRef}
      onPointerEnter={(event) => track(event, true)}
      onPointerMove={(event) => track(event, false)}
      className={`group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0F17]/85 shadow-[inset_0_1px_0_rgba(248,250,252,0.04)] backdrop-blur-xl transition-colors duration-500 hover:border-white/[0.14] ${className ?? ""}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), ${GLOW_COLORS[glow]}, transparent 65%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          padding: 1,
          background: `radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(248,250,252,0.22), transparent 70%)`,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function Reveal({ children, className, delay = 0 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  align?: "left" | "center";
}

export function SectionHeading({ id, eyebrow, title, description, align = "left" }: SectionHeadingProps) {
  const alignment = align === "center" ? "items-center text-center mx-auto" : "items-start text-left";
  return (
    <Reveal className={`flex max-w-2xl flex-col gap-4 ${alignment}`}>
      <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#94A3B8]">
        <span aria-hidden="true" className="h-px w-6 bg-gradient-to-r from-transparent to-[#06B6D4]" />
        {eyebrow}
      </span>
      <h2 id={id} className="text-balance text-3xl font-semibold tracking-tight text-[#F8FAFC] md:text-5xl">{title}</h2>
      <p className="text-pretty text-base leading-relaxed text-[#94A3B8] md:text-lg">{description}</p>
    </Reveal>
  );
}
