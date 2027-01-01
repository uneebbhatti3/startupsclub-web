/**
 * Limits and date helpers for the Ship logs pages. Every day here is the member's local calendar
 * day, never a UTC date.
 *
 * @packageDocumentation
 */

/** TO CONFIRM with the backend. */
export const shipLogLimits = {
  summary: 120,
  description: 280,
} as const;

/** Local calendar date as `YYYY-MM-DD`. */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** The local day `count` days before `date`. Safe across clock changes. */
export function daysBefore(date: Date, count: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - count);
}

/** `new Date("YYYY-MM-DD")` would read the day as UTC, which can be the day before. */
function fromDateKey(key: string): Date {
  return new Date(`${key}T00:00:00`);
}

/** For example "Dec 13", or "Dec 13, 2026" in another year, in the member's locale. */
export function formatDay(key: string, today: Date): string {
  const date = fromDateKey(key);
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: date.getFullYear() === today.getFullYear() ? undefined : "numeric",
  }).format(date);
}

/** "Today", "Yesterday", or the date. */
export function formatRecentDay(key: string, today: Date): string {
  if (key === toDateKey(today)) {
    return "Today";
  }
  return key === toDateKey(daysBefore(today, 1)) ? "Yesterday" : formatDay(key, today);
}

/** For example "Sat, Dec 13". */
export function formatWeekday(key: string): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(fromDateKey(key));
}

/** For example "Dec 13, 2026 · 4:42 PM", in the member's locale and timezone. */
export function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const day = new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
  const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
  return `${day} · ${time.format(date)}`;
}

/** For example "Dec 13, 4:18 PM". Without the year, which the ship log's own date shows. */
export function formatCommitTime(timestamp: string): string {
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

/** "1 commit" / "3 commits". */
export function formatCommitCount(count: number): string {
  return `${count} ${count === 1 ? "commit" : "commits"}`;
}
