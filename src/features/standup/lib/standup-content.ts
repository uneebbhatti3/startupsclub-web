import type {
  GoalRow,
  Standup,
  StandupDraft,
  StandupRange,
} from "@/features/standup/types/standup-types";

/**
 * Limits, date helpers and form draft helpers for the Standups page. Every day here is the member's local calendar
 * day, never a UTC date.
 *
 * @packageDocumentation
 */

/** Confirmed limits (D46). A standup also needs at least one goal. */
export const standupLimits = {
  goals: 5,
  goalText: 120,
  yesterday: 280,
  blockers: 280,
} as const;

/** Days in the "Last 7 days" card, today included. */
export const recentDayCount = 7;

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

/** The days shown before today, as the range to request. */
export function recentRange(today: Date): StandupRange {
  return {
    from: toDateKey(daysBefore(today, recentDayCount - 1)),
    to: toDateKey(daysBefore(today, 1)),
  };
}

/** For example "Thursday, 31 December", in the member's locale. */
export function formatToday(today: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(today);
}

/** For example "Sun, Dec 14", in the member's locale. */
export function formatDay(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

/** For example "9:14 AM", in the member's timezone and locale. */
export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(
    new Date(iso),
  );
}

/** "3 of 5 goals done". */
export function formatProgress(standup: Standup): string {
  const done = standup.goals.filter((goal) => goal.done).length;
  const total = standup.goals.length;
  return `${done} of ${total} ${total === 1 ? "goal" : "goals"} done`;
}

/** A goal row for the form; blank unless `values` says otherwise. */
export function newGoalRow(values: Partial<Omit<GoalRow, "key">> = {}): GoalRow {
  return { id: null, text: "", fromGoalId: null, ...values, key: crypto.randomUUID() };
}

/** The form's starting values: the saved standup, or one blank goal. */
export function toDraft(standup: Pick<Standup, keyof StandupDraft> | null): StandupDraft {
  return {
    yesterday: standup?.yesterday ?? "",
    goals: standup ? standup.goals.map(({ id, text }) => newGoalRow({ id, text })) : [newGoalRow()],
    blockers: standup?.blockers ?? "",
  };
}

type CleanDraft = Pick<Standup, "yesterday" | "blockers"> & {
  goals: Pick<GoalRow, "id" | "text">[];
};

/** The draft as it would be sent: trimmed, without empty goals, and `null` for empty text. */
export function cleanDraft({ yesterday, goals, blockers }: StandupDraft): CleanDraft {
  return {
    yesterday: yesterday.trim() || null,
    goals: goals
      .map(({ id, text }) => ({ id, text: text.trim() }))
      .filter(({ text }) => text !== ""),
    blockers: blockers.trim() || null,
  };
}

/** Whether saving the draft would change the standup. Ticks do not count; they save at once. */
export function hasChanges(draft: StandupDraft, standup: Standup): boolean {
  const next = cleanDraft(draft);
  return (
    next.yesterday !== standup.yesterday ||
    next.blockers !== standup.blockers ||
    next.goals.length !== standup.goals.length ||
    next.goals.some(
      ({ id, text }, index) =>
        id !== standup.goals[index]?.id || text !== standup.goals[index]?.text,
    )
  );
}
