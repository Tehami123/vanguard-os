export type HubId = "NYC" | "LDN" | "FRA" | "DXB" | "KHI" | "SIN";

export interface TreasuryHub {
  id: HubId;
  city: string;
  lat: number;
  lon: number;
  currency: string;
  liquidityUsd: number;
  settledToday: number;
  latencyMs: number;
}

export const TREASURY_HUBS: readonly TreasuryHub[] = [
  { id: "NYC", city: "New York", lat: 40.71, lon: -74.0, currency: "USD", liquidityUsd: 1_420_000_000, settledToday: 1284, latencyMs: 38 },
  { id: "LDN", city: "London", lat: 51.5, lon: -0.12, currency: "GBP", liquidityUsd: 684_000_000, settledToday: 932, latencyMs: 41 },
  { id: "FRA", city: "Frankfurt", lat: 50.11, lon: 8.68, currency: "EUR", liquidityUsd: 512_000_000, settledToday: 776, latencyMs: 44 },
  { id: "DXB", city: "Dubai", lat: 25.2, lon: 55.27, currency: "AED", liquidityUsd: 318_000_000, settledToday: 418, latencyMs: 52 },
  { id: "KHI", city: "Karachi", lat: 24.86, lon: 67.0, currency: "PKR", liquidityUsd: 96_000_000, settledToday: 261, latencyMs: 57 },
  { id: "SIN", city: "Singapore", lat: 1.35, lon: 103.82, currency: "SGD", liquidityUsd: 447_000_000, settledToday: 603, latencyMs: 49 },
];

export const HUB_ROUTES: readonly (readonly [HubId, HubId])[] = [
  ["NYC", "LDN"],
  ["NYC", "FRA"],
  ["LDN", "FRA"],
  ["FRA", "DXB"],
  ["LDN", "DXB"],
  ["DXB", "KHI"],
  ["DXB", "SIN"],
  ["KHI", "SIN"],
];

export type CurrencyCode = "USD" | "EUR" | "GBP" | "PKR";

export interface CurrencyAccount {
  code: CurrencyCode;
  name: string;
  symbol: string;
  locale: string;
  balance: number;
  usdRate: number;
  change24h: number;
  accounts: number;
  tilt: number;
}

export const CURRENCY_ACCOUNTS: readonly CurrencyAccount[] = [
  { code: "USD", name: "US Dollar", symbol: "$", locale: "en-US", balance: 48_215_400, usdRate: 1, change24h: 2.4, accounts: 6, tilt: 0.12 },
  { code: "EUR", name: "Euro", symbol: "€", locale: "de-DE", balance: 21_870_250, usdRate: 1.09, change24h: 1.1, accounts: 4, tilt: -0.18 },
  { code: "GBP", name: "British Pound", symbol: "£", locale: "en-GB", balance: 12_440_900, usdRate: 1.27, change24h: -0.6, accounts: 3, tilt: 0.24 },
  { code: "PKR", name: "Pakistani Rupee", symbol: "₨", locale: "en-PK", balance: 2_684_000_000, usdRate: 0.0036, change24h: 0.8, accounts: 2, tilt: -0.08 },
];

export type MatchStatus = "flagged" | "matched" | "blocked";

export interface InvoiceCheck {
  label: string;
  detail: string;
  pass: boolean;
}

export interface InvoicePreview {
  id: string;
  vendor: string;
  invoiceNumber: string;
  status: MatchStatus;
  summary: string;
  invoiced: number;
  purchaseOrder: number;
  received: number;
  headline: string;
  resolution: string;
  checks: readonly InvoiceCheck[];
}

export const INVOICE_PREVIEWS: readonly InvoicePreview[] = [
  {
    id: "acme",
    vendor: "Acme Logistics",
    invoiceNumber: "INV-20931",
    status: "flagged",
    summary: "$14,200 Variance Flagged",
    invoiced: 142_600,
    purchaseOrder: 128_400,
    received: 128_400,
    headline: "Billed above contracted freight rate",
    resolution: "Payment held. Vendor notified with contract terms.",
    checks: [
      { label: "Purchase order", detail: "PO-4471 · $128,400", pass: true },
      { label: "Goods received", detail: "312 pallets confirmed", pass: true },
      { label: "Contract rate", detail: "$4.85/mi billed vs $4.25/mi", pass: false },
    ],
  },
  {
    id: "atlas",
    vendor: "Atlas Cloud",
    invoiceNumber: "INV-7712",
    status: "matched",
    summary: "$8,450 Matched",
    invoiced: 8_450,
    purchaseOrder: 8_450,
    received: 8_450,
    headline: "Perfect three-way match",
    resolution: "Auto-approved and scheduled for Friday payment run.",
    checks: [
      { label: "Purchase order", detail: "PO-4502 · $8,450", pass: true },
      { label: "Service delivered", detail: "November usage confirmed", pass: true },
      { label: "Contract rate", detail: "Within committed pricing", pass: true },
    ],
  },
  {
    id: "kestrel",
    vendor: "Kestrel Freight",
    invoiceNumber: "INV-5530",
    status: "blocked",
    summary: "Duplicate Blocked",
    invoiced: 22_980,
    purchaseOrder: 22_980,
    received: 22_980,
    headline: "Already paid as INV-5529 on Nov 12",
    resolution: "Duplicate rejected before release. $22,980 protected.",
    checks: [
      { label: "Purchase order", detail: "PO-4398 · $22,980", pass: true },
      { label: "Goods received", detail: "Shipment KF-118 confirmed", pass: true },
      { label: "Duplicate scan", detail: "Matches paid INV-5529", pass: false },
    ],
  },
];

export const usdCompact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 2,
});

export const usdWhole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const integerFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});
