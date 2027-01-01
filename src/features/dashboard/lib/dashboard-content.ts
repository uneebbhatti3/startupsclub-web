import type { StandupItem } from "@/features/dashboard/types/dashboard-types";

/**
 * Small formatting helpers for the dashboard. Dates and times use the browser's timezone.
 *
 * @packageDocumentation
 */

const shortDate = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const clockTime = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

/** "Good morning, John" by local time; without a name, only the greeting. */
export function formatGreeting(name: string, now: Date = new Date()): string {
  const hour = now.getHours();
  let greeting = "Good evening";
  if (hour < 12) {
    greeting = "Good morning";
  } else if (hour < 17) {
    greeting = "Good afternoon";
  }
  const firstName = name.trim().split(/\s+/)[0];
  return firstName ? `${greeting}, ${firstName}` : greeting;
}

/** "1 day" / "12 days". */
export function formatDays(count: number): string {
  return `${count} ${count === 1 ? "day" : "days"}`;
}

/** "+6 pts", "0 pts" or "−3 pts". */
export function formatPointsChange(change: number): string {
  let sign = "";
  if (change > 0) {
    sign = "+";
  } else if (change < 0) {
    sign = "−";
  }
  const points = Math.abs(change);
  return `${sign}${points} ${points === 1 ? "pt" : "pts"}`;
}

/** Local calendar date as `YYYY-MM-DD`, the key the daily scores use. */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** "Dec 14" for a `YYYY-MM-DD` key, read as a local date rather than UTC. */
export function formatDateKey(key: string): string {
  return shortDate.format(new Date(`${key}T00:00:00`));
}

/** "9:14 AM" today, "Yesterday", then "Dec 12". */
export function formatActivityTime(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (toDateKey(date) === toDateKey(now)) {
    return clockTime.format(date);
  }
  if (toDateKey(date) === toDateKey(yesterday)) {
    return "Yesterday";
  }
  return shortDate.format(date);
}

/** "3 of 5", for the standup card and its activity row. */
export function formatDoneCount(items: readonly StandupItem[]): string {
  return `${items.filter((item) => item.done).length} of ${items.length}`;
}
