export type Currency = "USD" | "EUR" | "GBP" | "PKR";

const SYMBOLS: Record<Currency, string> = {
  USD: "$",
  EUR: "EUR ",
  GBP: "GBP ",
  PKR: "PKR ",
};

export function formatMinor(amount: bigint, currency: Currency): string {
  const negative = amount < 0n;
  const absolute = negative ? -amount : amount;
  const whole = absolute / 100n;
  const fraction = (absolute % 100n).toString().padStart(2, "0");
  return `${negative ? "-" : ""}${SYMBOLS[currency]}${whole.toString()}.${fraction}`;
}
