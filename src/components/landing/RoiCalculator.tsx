"use client";

import { useId, useState, type ChangeEvent } from "react";
import { integerFormat, usdCompact, usdWhole } from "./data";
import { Reveal, SectionHeading, SpotlightCard } from "./primitives";

const OVERCHARGE_RATE = 0.012;
const MINUTES_SAVED_PER_INVOICE = 11;
const LOADED_HOURLY_COST = 52;

interface RoiSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}

function RoiSlider({ label, value, min, max, step, display, onChange }: RoiSliderProps) {
  const id = useId();
  const progress = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm text-[#94A3B8]">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-2xl tabular-nums text-[#F8FAFC]">
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(Number(event.target.value))}
        aria-valuetext={display}
        className="vanguard-slider h-1 w-full rounded-full"
        style={{
          background: `linear-gradient(90deg, #06B6D4 0%, #10B981 ${progress}%, rgba(255,255,255,0.08) ${progress}%)`,
        }}
      />
      <div className="flex justify-between font-mono text-[11px] tabular-nums text-[#64748B]">
        <span>{usdCompactOrCount(min, label)}</span>
        <span>{usdCompactOrCount(max, label)}</span>
      </div>
    </div>
  );
}

function usdCompactOrCount(value: number, label: string): string {
  return label.includes("Spend") ? usdCompact.format(value) : integerFormat.format(value);
}

export function RoiCalculator() {
  const [monthlySpend, setMonthlySpend] = useState(8_000_000);
  const [monthlyInvoices, setMonthlyInvoices] = useState(4_000);

  const overchargesCaught = monthlySpend * 12 * OVERCHARGE_RATE;
  const hoursSaved = (monthlyInvoices * 12 * MINUTES_SAVED_PER_INVOICE) / 60;
  const annualSavings = overchargesCaught + hoursSaved * LOADED_HOURLY_COST;

  const results = [
    { label: "Overcharges caught", value: usdWhole.format(overchargesCaught), sub: "per year" },
    { label: "Hours saved", value: integerFormat.format(hoursSaved), sub: "finance team hours" },
  ];

  return (
    <section id="roi" aria-labelledby="roi-title" className="relative scroll-mt-20 py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          id="roi-title"
          eyebrow="Return on investment"
          title="See what you're leaving on the table."
          description="Drag the sliders. Watch savings compound."
        />

        <Reveal className="mt-14">
          <SpotlightCard glow="emerald">
            <div className="grid lg:grid-cols-2">
              <div className="flex flex-col gap-10 border-b border-white/[0.08] p-6 md:p-10 lg:border-b-0 lg:border-r">
                <RoiSlider
                  label="Monthly AP Spend"
                  value={monthlySpend}
                  min={500_000}
                  max={50_000_000}
                  step={250_000}
                  display={usdCompact.format(monthlySpend)}
                  onChange={setMonthlySpend}
                />
                <RoiSlider
                  label="Monthly Invoices"
                  value={monthlyInvoices}
                  min={250}
                  max={40_000}
                  step={250}
                  display={integerFormat.format(monthlyInvoices)}
                  onChange={setMonthlyInvoices}
                />
                <p className="text-xs leading-relaxed text-[#64748B]">
                  Assumes <span className="tabular-nums">1.2%</span> billing leakage recovered,{" "}
                  <span className="tabular-nums">{MINUTES_SAVED_PER_INVOICE}</span> minutes saved per invoice, and a{" "}
                  <span className="tabular-nums">${LOADED_HOURLY_COST}</span>/hr loaded cost.
                </p>
              </div>

              <div aria-live="polite" className="flex flex-col justify-between gap-10 p-6 md:p-10">
                <div className="flex flex-col gap-2">
                  <span className="text-sm text-[#94A3B8]">Annual Savings</span>
                  <span className="bg-gradient-to-b from-[#F8FAFC] to-[#6EE7B7] bg-clip-text font-mono text-5xl font-medium tabular-nums tracking-tight text-transparent md:text-6xl">
                    {usdWhole.format(annualSavings)}
                  </span>
                </div>
                <dl className="grid grid-cols-2 gap-4">
                  {results.map((result) => (
                    <div key={result.label} className="flex flex-col gap-1 rounded-xl border border-white/[0.08] bg-[#05070B]/60 p-4">
                      <dt className="text-xs text-[#94A3B8]">{result.label}</dt>
                      <dd className="font-mono text-xl tabular-nums text-[#F8FAFC]">{result.value}</dd>
                      <dd className="text-[11px] text-[#64748B]">{result.sub}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}
