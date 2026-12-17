export type CurrencyCode = "USD" | "EUR" | "GBP" | "PKR" | "SGD" | "AED";

export type NavThemeMode = "dark" | "light";

export type ThemePreference = "auto" | "dark" | "light";

export interface VaultCurrencyProfile {
  code: "USD" | "EUR" | "GBP" | "PKR";
  label: string;
  vaultName: string;
  cardMasked: string;
  balanceMinor: bigint;
  dailyLimitMinor: bigint;
  fxSpreadBps: number;
  settlementRail: string;
  cardFinishHex: string;
  accentHex: string;
  activeRule: string;
}

export interface PipelineStageSpec {
  id: "contract" | "po" | "policy" | "ledger" | "audit";
  step: string;
  title: string;
  shortLabel: string;
  statusLabel: string;
  statusTone: "emerald" | "amber" | "indigo";
  latencyMs: string;
  summary: string;
  invariant: string;
  fields: readonly { key: string; value: string; highlight?: boolean }[];
}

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
 * Formats integer minor-unit bigint values (e.g., 1420000n -> "$14,200.00")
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
    headline: "Eliminate carrier detention surcharges & duplicate freight bills",
    summary:
      "Automatically match customs brokerage, ocean freight, and rail bills against master rate cards across USD, EUR, GBP, and PKR corridors.",
    metrics: [
      {
        label: "Overcharges Blocked",
        value: "1.42%",
        detail: "Of total carrier AP spend",
      },
      {
        label: "3-Way Auto-Match",
        value: "94.8%",
        detail: "Zero-touch invoice clearance",
      },
      {
        label: "Month-End Close",
        value: "1.4 Days",
        detail: "Down from 11 business days",
      },
    ],
    workflowHighlight:
      "Contract rate-cap rules flag unauthorized fuel & demurrage surcharges before approval routing.",
  },
  {
    id: "wholesale",
    label: "Wholesale Distribution",
    headline: "Stop partial-shipment invoice drift across thousands of SKUs",
    summary:
      "Enforce strict purchase order quantity and unit-cost tolerances across regional warehouses and multi-currency suppliers.",
    metrics: [
      {
        label: "PO Variance Caught",
        value: "$418K",
        detail: "Annual recovery per $30M AP",
      },
      {
        label: "Duplicate Prevention",
        value: "100%",
        detail: "Org-scoped idempotency keys",
      },
      {
        label: "AP Team Throughput",
        value: "4.6x",
        detail: "Invoices cleared per analyst",
      },
    ],
    workflowHighlight:
      "PO quantity mismatches automatically quarantine invoices as DISPUTED with vendor debit memos.",
  },
  {
    id: "saas",
    label: "SaaS Scale-Ups",
    headline: "Enforce board-ready spend policies & cloud vendor rate caps",
    summary:
      "Replace ad-hoc Slack approvals with deterministic department thresholds, dual-approver gates, and instant audit trails.",
    metrics: [
      {
        label: "FX Spread Saved",
        value: "42 bps",
        detail: "Across EUR & GBP contractors",
      },
      {
        label: "Audit Prep Time",
        value: "< 15 min",
        detail: "Cryptographic hash export",
      },
      {
        label: "Policy Compliance",
        value: "99.9%",
        detail: "Enforced at API boundary",
      },
    ],
    workflowHighlight:
      "Dual-signature spend policies trigger automatically when vendor invoices exceed department caps.",
  },
  {
    id: "holding",
    label: "Multi-Entity Holding Groups",
    headline: "Consolidate subsidiaries on one cryptographic general ledger",
    summary:
      "Maintain strict per-entity RBAC isolation while giving group CFOs live treasury visibility and provable intercompany journals.",
    metrics: [
      {
        label: "Subsidiary Isolation",
        value: "4-Role RBAC",
        detail: "Scoped by organizationId",
      },
      {
        label: "Ledger Precision",
        value: "0.00 Drift",
        detail: "100% BigInt minor-unit math",
      },
      {
        label: "Hash Verification",
        value: "SHA-256",
        detail: "Continuous chain integrity",
      },
    ],
    workflowHighlight:
      "Read-only AUDITOR roles verify entity trial balances and hash chains without write privileges.",
  },
];

export const ARCHITECTURE_LAYERS: readonly ArchitectureLayerSpec[] = [
  {
    id: "contracts",
    indexLabel: "01",
    title: "Contracts & POs",
    subtitle: "3-Way Ingestion & Variance Guard",
    description:
      "Every incoming invoice line is checked against contracted rate caps, PO quantities, and organization-scoped idempotency keys before entering approval.",
    invariant: "CONTRACT_RATE_VIOLATION · 0 DRIFT",
    accentHex: "#f59e0b",
    sampleCode: "INV-ACME-0084 · Variance +$14,200.00 -> FLAGGED",
  },
  {
    id: "policy",
    indexLabel: "02",
    title: "Spend Policy Engine",
    subtitle: "Programmable RBAC & Approval Gates",
    description:
      "Department thresholds and multi-currency exposure limits enforce single or dual FINANCE_APPROVER sign-off with zero bypass paths.",
    invariant: "4-ROLE RBAC · ORG-SCOPED",
    accentHex: "#38bdf8",
    sampleCode: "Threshold > $25,000.00 -> 2 Approvers Required",
  },
  {
    id: "ledger",
    indexLabel: "03",
    title: "BigInt Double-Entry Ledger",
    subtitle: "Atomic Minor-Unit Journal Posting",
    description:
      "Approved settlements post balanced debit and credit journal_lines inside a single ACID db.transaction() using strict 64-bit integer minor units.",
    invariant: "SUM(debitMinor) === SUM(creditMinor)",
    accentHex: "#10b981",
    sampleCode: "DR 5000 Freight $12,800.00 / CR 2000 AP $12,800.00",
  },
  {
    id: "audit",
    indexLabel: "04",
    title: "SHA-256 Audit Chain",
    subtitle: "Immutable Cryptographic Proof",
    description:
      "Every financial or policy mutation appends a sequential audit_logs row linking prevHash to currentHash, making retroactive tampering mathematically detectable.",
    invariant: "prevHash -> currentHash · VERIFIED",
    accentHex: "#6366f1",
    sampleCode: "#1044 · 91b7e503... -> c60e2a8f... [VALID ✓]",
  },
];

export const SAAS_PLANS: readonly SaasPlanSpec[] = [
  {
    id: "growth",
    name: "Growth",
    tagline: "Core 3-way AP matching & immutable double-entry ledger",
    monthlyFeeMinor: 150000n,
    spendCeilingLabel: "Up to $750K / mo AP",
    invoiceCeilingLabel: "Up to 500 invoices / mo",
    highlights: [
      "Automated contract, PO & invoice 3-way matching",
      "BigInt double-entry general ledger & trial balance",
      "SHA-256 tamper-evident audit chain",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    tagline: "Multi-currency treasury routing & dual-approver controls",
    monthlyFeeMinor: 380000n,
    spendCeilingLabel: "$750K – $3.5M / mo AP",
    invoiceCeilingLabel: "Up to 2,000 invoices / mo",
    highlights: [
      "USD, EUR, GBP, PKR, SGD & AED settlement corridors",
      "Department spend policies & 4-role RBAC",
      "Idempotent ERP & webhook reconciliation",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "High-volume global treasury & external auditor portal",
    monthlyFeeMinor: 790000n,
    spendCeilingLabel: "$3.5M – $10M+ / mo AP",
    invoiceCeilingLabel: "Up to 5,000+ invoices / mo",
    highlights: [
      "Multi-entity subsidiary consolidation & FX spread desk",
      "Dedicated auditor cryptographic verification portal",
      "Custom SLA, SAML SSO & isolated Postgres cluster",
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

  // 1.18% annual rate overcharges caught via contract rate-cap enforcement
  const rateOverchargesMinor = (annualSpendMinor * 118n) / 10_000n;

  // 0.44% duplicate / PO mismatch blocked + $16.50 automated matching operational cost per invoice
  const duplicateInvoicesMinor =
    (annualSpendMinor * 44n) / 10_000n + monthlyInvoices * 12n * 1_650n;

  // 42 bps institutional FX spread savings on non-USD volume
  const fxSpreadSavingsMinor = (annualFxVolumeMinor * 42n) / 10_000n;

  const totalAnnualSavingsMinor =
    rateOverchargesMinor + duplicateInvoicesMinor + fxSpreadSavingsMinor;

  // ~0.28 hours (17 mins) saved per invoice across manual 3-way match, coding & month-end close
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

export const VAULT_CURRENCY_PROFILES: readonly VaultCurrencyProfile[] = [
  {
    code: "USD",
    label: "US Dollar",
    vaultName: "Primary Operating Treasury · USD",
    cardMasked: "•••• •••• •••• 4829",
    balanceMinor: 148_250_000n,
    dailyLimitMinor: 25_000_000n,
    fxSpreadBps: 0,
    settlementRail: "Fedwire / ACH Same-Day",
    cardFinishHex: "#181e29",
    accentHex: "#10b981",
    activeRule: "Dual FINANCE_APPROVER required > $50,000.00",
  },
  {
    code: "EUR",
    label: "Euro",
    vaultName: "Frankfurt SEPA Liquidity Vault · EUR",
    cardMasked: "•••• •••• •••• 9104",
    balanceMinor: 64_020_000n,
    dailyLimitMinor: 15_000_000n,
    fxSpreadBps: 11,
    settlementRail: "SEPA Instant · Frankfurt",
    cardFinishHex: "#152130",
    accentHex: "#38bdf8",
    activeRule: "Auto-hedged vs USD base · 11 bps institutional cap",
  },
  {
    code: "GBP",
    label: "British Pound",
    vaultName: "London Clearing Treasury · GBP",
    cardMasked: "•••• •••• •••• 3371",
    balanceMinor: 31_890_000n,
    dailyLimitMinor: 10_000_000n,
    fxSpreadBps: 12,
    settlementRail: "CHAPS / Faster Payments",
    cardFinishHex: "#1c1f2b",
    accentHex: "#818cf8",
    activeRule: "Customs & Freight MSA cards capped at GBP 75,000.00",
  },
  {
    code: "PKR",
    label: "Pakistani Rupee",
    vaultName: "Karachi Maritime Settlement · PKR",
    cardMasked: "•••• •••• •••• 7742",
    balanceMinor: 2_450_000_000n,
    dailyLimitMinor: 400_000_000n,
    fxSpreadBps: 18,
    settlementRail: "IBFT / Raast Corporate Rail",
    cardFinishHex: "#13231d",
    accentHex: "#34d399",
    activeRule: "3-Way PO match mandatory prior to PKR disbursement",
  },
];

export const PIPELINE_STAGES: readonly PipelineStageSpec[] = [
  {
    id: "contract",
    step: "01",
    title: "Contract Cap Verification",
    shortLabel: "Contract Cap",
    statusLabel: "RATE CAP VERIFIED",
    statusTone: "amber",
    latencyMs: "4.2 ms",
    summary:
      "Line items on incoming invoice INV-ACME-0042 are parsed into BigInt minor units and checked against the vendor's active Master Services Agreement rate cap.",
    invariant: "unitPriceMinor <= contract.rateCapMinor",
    fields: [
      { key: "Contract Ref", value: "MSA-2026-BLUE-HARBOR" },
      { key: "Rate Cap", value: "$980.00 / unit" },
      { key: "Invoice Unit Rate", value: "$980.00 / unit" },
      { key: "Variance Detected", value: "$0.00 (0.00%)", highlight: true },
    ],
  },
  {
    id: "po",
    step: "02",
    title: "3-Way Purchase Order Match",
    shortLabel: "PO Match",
    statusLabel: "3-WAY MATCH OK",
    statusTone: "emerald",
    latencyMs: "6.8 ms",
    summary:
      "Quantities, line totals, and organization-scoped idempotencyKey are cross-verified against PO-2026-0002 to eliminate duplicate or over-shipped bills.",
    invariant: "UNIQUE(organizationId, idempotencyKey)",
    fields: [
      { key: "Purchase Order", value: "PO-2026-0002" },
      { key: "PO Approved Ceiling", value: "$19,600.00" },
      { key: "Invoice Total", value: "$18,450.00" },
      { key: "Idempotency Key", value: "inv-acme-0042-v1", highlight: true },
    ],
  },
  {
    id: "policy",
    step: "03",
    title: "Programmable Policy Approval",
    shortLabel: "Policy Approval",
    statusLabel: "DUAL-SIG APPROVED",
    statusTone: "emerald",
    latencyMs: "11.4 ms",
    summary:
      "Spend policy engine routes payouts exceeding department thresholds to authorized FINANCE_APPROVER and OWNER roles with zero bypass paths.",
    invariant: "approvals >= policy.requiredApprovers",
    fields: [
      { key: "Policy Rule", value: "Logistics > $10,000.00" },
      { key: "Required Approvers", value: "2 of 2 Signatures" },
      { key: "Approver 01", value: "Priya Shah (FINANCE_APPROVER)" },
      { key: "Approver 02", value: "Morgan Chen (OWNER)", highlight: true },
    ],
  },
  {
    id: "ledger",
    step: "04",
    title: "BigInt Double-Entry Posting",
    shortLabel: "Double-Entry Post",
    statusLabel: "BALANCED · COMMITTED",
    statusTone: "emerald",
    latencyMs: "8.1 ms",
    summary:
      "Inside one atomic db.transaction(), balanced debit and credit journal_lines are posted using strict 64-bit integer minor units.",
    invariant: "SUM(debitMinor) === SUM(creditMinor)",
    fields: [
      { key: "DR 5000 Freight Expense", value: "$18,450.00 (1845000n)" },
      { key: "CR 2000 Accounts Payable", value: "$18,450.00 (1845000n)" },
      { key: "Net Trial Balance Drift", value: "$0.00 (0n)", highlight: true },
      { key: "Journal Entry Ref", value: "JE-2026-0419 · POSTED" },
    ],
  },
  {
    id: "audit",
    step: "05",
    title: "SHA-256 Audit Chain Seal",
    shortLabel: "SHA-256 Hash",
    statusLabel: "CHAIN VERIFIED ✓",
    statusTone: "indigo",
    latencyMs: "2.3 ms",
    summary:
      "An immutable audit_logs row hashes the prior chain digest with the entity diff, proving cryptographic continuity for external auditors.",
    invariant: "SHA256(seq + prevHash + diffJson) === currentHash",
    fields: [
      { key: "Audit Sequence", value: "#1045" },
      { key: "prevHash", value: "91b7e503...44c8d19e" },
      { key: "currentHash", value: "d4f81a2c...90e3b71a", highlight: true },
      { key: "Chain Verification", value: "100% VALID · IMMUTABLE" },
    ],
  },
];
