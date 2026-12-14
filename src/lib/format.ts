export function formatPrice(amount: number | string, currency = "PKR"): string {
  const num = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(num)) return `${currency} 0`;
  const formatted = new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 0,
  }).format(num);
  return `${currency} ${formatted}`;
}

export function formatSpecValue(value: string | null | undefined): string {
  if (!value || !value.trim()) {
    return "Specifications to be confirmed";
  }
  return value;
}
