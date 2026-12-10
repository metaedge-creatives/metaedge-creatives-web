/** Count timestamps per calendar day for the last `days` days (oldest first), in local time. */
export function dailySeries(dates: string[], days: number, now = new Date()): { day: string; label: string; count: number }[] {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1));
  const out = Array.from({ length: days }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return { day: d.toDateString(), label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), count: 0 };
  });
  const idx = new Map(out.map((o, i) => [o.day, i]));
  for (const s of dates) { const i = idx.get(new Date(s).toDateString()); if (i !== undefined) out[i]!.count++; }
  return out;
}

/** Percent change between the two halves of a series; null when the first half is empty. */
export function trend(series: { count: number }[]): number | null {
  const h = Math.floor(series.length / 2);
  const a = series.slice(0, h).reduce((n, x) => n + x.count, 0), b = series.slice(h).reduce((n, x) => n + x.count, 0);
  return a === 0 ? null : Math.round(((b - a) / a) * 100);
}
