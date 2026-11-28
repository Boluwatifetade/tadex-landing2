export function formatWinRate(value?: number | null): string {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1
    ? `${(value * 100).toFixed(1)}%`
    : "N/A";
}

export function formatTradePrice(value?: number | null): string {
  return typeof value === "number" && Number.isFinite(value)
    ? `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`
    : "—";
}
