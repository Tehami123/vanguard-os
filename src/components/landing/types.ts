export type CurrencyCode = "USD" | "EUR" | "GBP" | "PKR" | "SGD" | "AED";

export type NavThemeMode = "dark" | "light";

export type ThemePreference = "auto" | "dark" | "light";

export interface GlobeCityNode {
  id: string;
  city: string;
  currency: CurrencyCode;
  lat: number;
  lon: number;
  corridorVolumeMinor: bigint;
  fxSpreadSavedBps: number;
  settlementSpeed: string;
  dailyTxCount: number;
  primaryPair: string;
}

export interface IndustryUseCase {
  id: "logistics" | "wholesale" | "saas" | "holding";
  label: string;
  headline: string;
  summary: string;
  metrics: readonly {
    label: string;
    value: string;
    detail: string;
  }[];
  workflowHighlight: string;
}

export interface ArchitectureLayerSpec {
  id: "contracts" | "policy" | "ledger" | "audit";
  indexLabel: string;
  title: string;
  subtitle: string;
  description: string;
  invariant: string;
  accentHex: string;
  sampleCode: string;
}

export interface RoiInputs {
  monthlySpendK: number; // integer thousands USD ($50K to $10,000K)
  monthlyInvoices: number; // integer count (50 to 5,000)
  fxSharePercent: number; // integer percent (0% to 75%)
}

export type SaasPlanId = "growth" | "scale" | "enterprise";

export interface SaasPlanSpec {
  id: SaasPlanId;
  name: string;
  tagline: string;
  monthlyFeeMinor: bigint;
  spendCeilingLabel: string;
  invoiceCeilingLabel: string;
  highlights: readonly string[];
}

export interface RoiCalculationResult {
  annualSpendMinor: bigint;
  monthlyFxVolumeMinor: bigint;
  annualFxVolumeMinor: bigint;
  rateOverchargesMinor: bigint;
  duplicateInvoicesMinor: bigint;
  fxSpreadSavingsMinor: bigint;
  totalAnnualSavingsMinor: bigint;
  hoursSavedAnnually: bigint;
  recommendedPlan: SaasPlanSpec;
  annualPlatformCostMinor: bigint;
  netSavingsMinor: bigint;
  roiMultipleTenths: bigint;
  paybackDays: bigint;
}

const CURRENCY_PREFIX: Record<CurrencyCode, string> = {
  USD: "$",
  EUR: "EUR ",
  GBP: "GBP ",
  PKR: "PKR ",
  SGD: "SGD ",
  AED: "AED ",
};

/**
 * Formats integer minor-unit values (e.g., 1420000n -> "$14,200.00")
 * without converting monetary amounts to floating-point numbers.
 */
export function formatMinorCurrency(
  amountMinor: bigint,
  currency: CurrencyCode = "USD",
  options?: { includeDecimals?: boolean; showPlus?: boolean },
): string {
  const includeDecimals = options?.includeDecimals ?? true;
  const showPlus = options?.showPlus ?? false;
  const isNegative = amountMinor < 0n;
  const absMinor = isNegative ? -amountMinor : amountMinor;
  const whole = absMinor / 100n;
  const fraction = (absMinor % 100n).toString().padStart(2, "0");

  const wholeStr = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const sign = isNegative ? "-" : showPlus && amountMinor > 0n ? "+" : "";
  const prefix = CURRENCY_PREFIX[currency];

  return includeDecimals
    ? `${sign}${prefix}${wholeStr}.${fraction}`
    : `${sign}${prefix}${wholeStr}`;
}

export function formatCompactUsdMinor(amountMinor: bigint): string {
  const absMinor = amountMinor < 0n ? -amountMinor : amountMinor;
  const dollars = absMinor / 100n;
  if (dollars >= 1_000_000n) {
    const tenths = (dollars * 10n) / 1_000_000n;
    const wholeM = tenths / 10n;
    const decM = tenths % 10n;
    return decM === 0n
      ? `$${wholeM.toString()}M`
      : `$${wholeM.toString()}.${decM.toString()}M`;
  }
  if (dollars >= 1_000n) {
    const thousands = dollars / 1_000n;
    return `$${thousands.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}K`;
  }
  return `$${dollars.toString()}`;
}

export const GLOBE_CITIES: readonly GlobeCityNode[] = [
  {
    id: "nyc",
    city: "New York",
    currency: "USD",
    lat: 40.7128,
    lon: -74.006,
    corridorVolumeMinor: 148_500_000_00n,
    fxSpreadSavedBps: 38,
    settlementSpeed: "1.8s",
    dailyTxCount: 1420,
    primaryPair: "USD / EUR",
  },
  {
    id: "lon",
    city: "London",
    currency: "GBP",
    lat: 51.5074,
    lon: -0.1278,
    corridorVolumeMinor: 92_400_000_00n,
    fxSpreadSavedBps: 44,
    settlementSpeed: "2.3s",
    dailyTxCount: 980,
    primaryPair: "GBP / USD",
  },
  {
    id: "fra",
    city: "Frankfurt",
    currency: "EUR",
    lat: 50.1109,
    lon: 8.6821,
    corridorVolumeMinor: 84_100_000_00n,
    fxSpreadSavedBps: 41,
    settlementSpeed: "2.1s",
    dailyTxCount: 865,
    primaryPair: "EUR / USD",
  },
  {
    id: "dxb",
    city: "Dubai",
    currency: "AED",
    lat: 25.2048,
    lon: 55.2708,
    corridorVolumeMinor: 41_800_000_00n,
    fxSpreadSavedBps: 56,
    settlementSpeed: "2.9s",
    dailyTxCount: 412,
    primaryPair: "AED / USD",
  },
  {
    id: "khi",
    city: "Karachi",
    currency: "PKR",
    lat: 24.8607,
    lon: 67.0011,
    corridorVolumeMinor: 28_600_000_00n,
    fxSpreadSavedBps: 118,
    settlementSpeed: "3.4s",
    dailyTxCount: 340,
    primaryPair: "USD / PKR",
  },
  {
    id: "sin",
    city: "Singapore",
    currency: "SGD",
    lat: 1.3521,
    lon: 103.8198,
    corridorVolumeMinor: 67_900_000_00n,
    fxSpreadSavedBps: 47,
    settlementSpeed: "2.6s",
    dailyTxCount: 730,
    primaryPair: "SGD / USD",
  },
];

export const INDUSTRY_USE_CASES: readonly IndustryUseCase[] = [
  {
    id: "logistics",
    label: "Global Logistics",
    headline: "Catch carrier surcharges and duplicate freight bills",
    summary:
      "Match ocean, rail, and customs bills against contracted rate cards across USD, EUR, GBP, and PKR.",
    metrics: [
      {
        label: "Overcharges Blocked",
        value: "1.42%",
        detail: "Of total carrier spend",
      },
      {
        label: "Auto-Match Rate",
        value: "94.8%",
        detail: "Zero-touch clearance",
      },
      {
        label: "Month-End Close",
        value: "1.4 Days",
        detail: "Down from 11 days",
      },
    ],
    workflowHighlight:
      "Contract rate rules pause unauthorized fuel and detention surcharges before payout.",
  },
  {
    id: "wholesale",
    label: "Wholesale Distribution",
    headline: "Prevent partial-shipment billing drift across SKUs",
    summary:
      "Enforce purchase order quantity and unit-price limits across warehouses and international suppliers.",
    metrics: [
      {
        label: "Variance Caught",
        value: "$418K",
        detail: "Annual recovery per $30M",
      },
      {
        label: "Duplicate Guard",
        value: "100%",
        detail: "Blocked before payout",
      },
      {
        label: "Team Throughput",
        value: "4.6x",
        detail: "Bills cleared per analyst",
      },
    ],
    workflowHighlight:
      "Quantity mismatches automatically hold bills for review and generate vendor dispute notes.",
  },
  {
    id: "saas",
    label: "SaaS Scale-Ups",
    headline: "Replace ad-hoc approvals with clear spend controls",
    summary:
      "Set department limits, dual-approver gates, and transparent FX payouts for global contractors.",
    metrics: [
      {
        label: "FX Spread Saved",
        value: "42 bps",
        detail: "Across EUR & GBP payouts",
      },
      {
        label: "Audit Prep Time",
        value: "< 15 min",
        detail: "One-click ledger export",
      },
      {
        label: "Policy Compliance",
        value: "99.9%",
        detail: "Enforced pre-payout",
      },
    ],
    workflowHighlight:
      "Bills exceeding department budgets automatically require finance leadership sign-off.",
  },
  {
    id: "holding",
    label: "Multi-Entity Groups",
    headline: "Consolidate subsidiaries on one audit-ready ledger",
    summary:
      "Keep strict entity separation while giving group CFOs live cash visibility across every subsidiary.",
    metrics: [
      {
        label: "Entity Access",
        value: "4-Role Control",
        detail: "Scoped per subsidiary",
      },
      {
        label: "Ledger Accuracy",
        value: "0.00 Drift",
        detail: "Exact-cent accounting",
      },
      {
        label: "Audit Status",
        value: "Verified",
        detail: "Tamper-evident records",
      },
    ],
    workflowHighlight:
      "External auditors receive read-only access to verified trial balances and approval histories.",
  },
];

export const ARCHITECTURE_LAYERS: readonly ArchitectureLayerSpec[] = [
  {
    id: "contracts",
    indexLabel: "01",
    title: "Contracts & POs",
    subtitle: "Rate & Duplicate Protection",
    description:
      "Verify every vendor bill against contracted rate caps and open purchase orders before approval.",
    invariant: "Rate & Duplicate Guard",
    accentHex: "#f59e0b",
    sampleCode: "INV-0084 · $14,200.00 Variance Flagged",
  },
  {
    id: "policy",
    indexLabel: "02",
    title: "Approval Policies",
    subtitle: "Department Spend Rules",
    description:
      "Route high-value bills through department limits and dual-approver gates with full accountability.",
    invariant: "Policy Rules Enforced",
    accentHex: "#38bdf8",
    sampleCode: "Bills > $25,000.00 · 2 Approvals Required",
  },
  {
    id: "ledger",
    indexLabel: "03",
    title: "Double-Entry Ledger",
    subtitle: "Exact-Cent Accounting",
    description:
      "Post balanced accounting entries across USD, EUR, GBP, and PKR with zero rounding drift.",
    invariant: "Always Balanced",
    accentHex: "#10b981",
    sampleCode: "Freight $12,800.00 · Payables $12,800.00",
  },
  {
    id: "audit",
    indexLabel: "04",
    title: "Audit Trail",
    subtitle: "Continuous Audit Readiness",
    description:
      "Preserve an immutable, time-stamped record of every approval, payout, and policy change.",
    invariant: "Audit Ready",
    accentHex: "#6366f1",
    sampleCode: "Approval #1044 · Verified Ready for Audit",
  },
];

export const SAAS_PLANS: readonly SaasPlanSpec[] = [
  {
    id: "growth",
    name: "Growth",
    tagline: "Automated 3-way bill matching and balanced ledger",
    monthlyFeeMinor: 150000n,
    spendCeilingLabel: "Up to $750K / mo AP",
    invoiceCeilingLabel: "Up to 500 bills / mo",
    highlights: [
      "Automated contract and PO matching",
      "Exact-cent double-entry general ledger",
      "Tamper-evident approval and payout logs",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    tagline: "Multi-currency treasury accounts and dual approvals",
    monthlyFeeMinor: 380000n,
    spendCeilingLabel: "$750K – $3.5M / mo AP",
    invoiceCeilingLabel: "Up to 2,000 bills / mo",
    highlights: [
      "USD, EUR, GBP, PKR, SGD & AED settlement rails",
      "Department spend rules and role controls",
      "Automated ERP sync and duplicate detection",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "Multi-entity consolidation and dedicated auditor portal",
    monthlyFeeMinor: 790000n,
    spendCeilingLabel: "$3.5M – $10M+ / mo AP",
    invoiceCeilingLabel: "Up to 5,000+ bills / mo",
    highlights: [
      "Multi-entity cash runway and FX desk",
      "Read-only external auditor verification portal",
      "Custom SLA, SAML SSO, and dedicated support",
    ],
  },
];

export function calculateRoi(inputs: RoiInputs): RoiCalculationResult {
  const monthlySpendMinor = BigInt(inputs.monthlySpendK) * 100_000n;
  const annualSpendMinor = monthlySpendMinor * 12n;
  const monthlyInvoices = BigInt(inputs.monthlyInvoices);
  const fxShareBps = BigInt(inputs.fxSharePercent) * 100n;

  const monthlyFxVolumeMinor = (monthlySpendMinor * fxShareBps) / 10_000n;
  const annualFxVolumeMinor = monthlyFxVolumeMinor * 12n;

  const rateOverchargesMinor = (annualSpendMinor * 118n) / 10_000n;
  const duplicateInvoicesMinor =
    (annualSpendMinor * 44n) / 10_000n + monthlyInvoices * 12n * 1_650n;
  const fxSpreadSavingsMinor = (annualFxVolumeMinor * 42n) / 10_000n;

  const totalAnnualSavingsMinor =
    rateOverchargesMinor + duplicateInvoicesMinor + fxSpreadSavingsMinor;

  const hoursSavedAnnually = (monthlyInvoices * 12n * 28n) / 100n;

  let recommendedPlan = SAAS_PLANS[0];
  if (inputs.monthlySpendK > 3500 || inputs.monthlyInvoices > 2000) {
    recommendedPlan = SAAS_PLANS[2];
  } else if (inputs.monthlySpendK > 750 || inputs.monthlyInvoices > 500) {
    recommendedPlan = SAAS_PLANS[1];
  }

  const annualPlatformCostMinor = recommendedPlan.monthlyFeeMinor * 12n;
  const netSavingsMinor = totalAnnualSavingsMinor - annualPlatformCostMinor;
  const roiMultipleTenths =
    annualPlatformCostMinor > 0n
      ? (totalAnnualSavingsMinor * 10n) / annualPlatformCostMinor
      : 0n;
  const paybackDays =
    totalAnnualSavingsMinor > 0n
      ? (annualPlatformCostMinor * 365n) / totalAnnualSavingsMinor
      : 0n;

  return {
    annualSpendMinor,
    monthlyFxVolumeMinor,
    annualFxVolumeMinor,
    rateOverchargesMinor,
    duplicateInvoicesMinor,
    fxSpreadSavingsMinor,
    totalAnnualSavingsMinor,
    hoursSavedAnnually,
    recommendedPlan,
    annualPlatformCostMinor,
    netSavingsMinor,
    roiMultipleTenths,
    paybackDays,
  };
}
