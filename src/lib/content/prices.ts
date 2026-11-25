type Price = { priceMode: "quote"; amountMinor: null; currency: null }
  | { priceMode: "fixed" | "from"; amountMinor: number; currency: string };

const currencyFormat = (currency: string) => new Intl.NumberFormat("es-AR", {
  style: "currency", currency, currencyDisplay: "code",
});
const digits = (currency: string) => currencyFormat(currency).resolvedOptions().maximumFractionDigits ?? 2;

export function priceLabel({ priceMode, currency, amountMinor }: Price) {
  if (priceMode === "quote") return "A cotizar";
  // Format the exact decimal without rounding cents through a floating-point division.
  const label = (currencyFormat(currency).format as (value: string) => string)(minorToInput(amountMinor, currency));
  return priceMode === "from" ? `Desde ${label}` : label;
}

export function minorToInput(amount: number, currency: string) {
  const scale = digits(currency);
  if (!scale) return String(amount);
  const value = String(amount).padStart(scale + 1, "0");
  return `${value.slice(0, -scale)}.${value.slice(-scale)}`;
}

export function parsePriceInput(raw: string, currency: string) {
  if (!/^[A-Z]{3}$/.test(currency)) return null;
  const match = /^([0-9]{1,16})(?:[,.]([0-9]+))?$/.exec(raw.trim());
  if (!match) return null;
  const scale = digits(currency);
  const decimals = match[2] ?? "";
  if (decimals.length > scale) return null;
  const value = Number(match[1] + decimals.padEnd(scale, "0"));
  return Number.isSafeInteger(value) ? value : null;
}
