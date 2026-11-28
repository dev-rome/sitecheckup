const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 0,
});

const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "$1,140" */
export function formatMoney(dollars: number): string {
  return money.format(dollars);
}

/** 0.35 → "35%" */
export function formatPercent(share: number): string {
  return percent.format(share);
}

/** "2026-11-28" → "28 Nov 2026" */
export function formatDate(isoDate: string): string {
  return date.format(new Date(`${isoDate}T00:00:00Z`));
}
