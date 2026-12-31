import { daysBefore, toDateKey } from "@/features/standup/lib/standup-content";
import type { Standup, StandupClub } from "@/features/standup/types/standup-types";

/**
 * Hard-coded standups for the Standups page, imported only by `standup-service.ts`. The days are
 * relative to today, so the last week always looks current.
 *
 * @packageDocumentation
 */

type PastDay = {
  daysAgo: number;
  yesterday: string | null;
  goals: { text: string; done: boolean }[];
  blockers: string | null;
};

// FIXTURE: replaced by the club that comes with `GET /standups/today`.
export const clubFixture: StandupClub = {
  id: "club-1",
  name: "Night Shift Builders",
  memberCount: 14,
};

// FIXTURE: replaced by `GET /standups?from=&to=`. Four days ago is missing on purpose, so
// one day shows as missed.
const pastDays: PastDay[] = [
  {
    daysAgo: 1,
    yesterday: "Shipped the CSV import and cleaned up the empty states.",
    goals: [
      { text: "Add retry to the invoice webhook", done: true },
      { text: "Review the onboarding copy with Bilal", done: true },
      { text: "Record a two-minute product demo", done: false },
      {
        text: "Write to the five beta testers who stopped using the app and ask what got in their way this week",
        done: false,
      },
    ],
    blockers: null,
  },
  {
    daysAgo: 2,
    yesterday: null,
    goals: [
      { text: "Finish the CSV import", done: true },
      { text: "Design empty states", done: true },
      { text: "Plan next week", done: true },
    ],
    blockers: null,
  },
  {
    daysAgo: 3,
    yesterday: "Interviewed two users.",
    goals: [
      { text: "Write up the interviews", done: true },
      { text: "Start the CSV import", done: true },
      { text: "Compare email providers", done: true },
      { text: "Update the roadmap", done: false },
    ],
    blockers: "Waiting for access to the staging server",
  },
  {
    daysAgo: 5,
    yesterday: "Fixed the timezone bug in reminders.",
    goals: [{ text: "Interview two users", done: true }],
    blockers: null,
  },
  {
    daysAgo: 6,
    yesterday: null,
    goals: [
      { text: "Fix the timezone bug in reminders", done: true },
      { text: "Reply to support emails", done: true },
      { text: "Draft the launch post", done: false },
      { text: "Set up error alerts", done: true },
      { text: "Tidy the backlog", done: false },
    ],
    blockers: null,
  },
];

/** The member's earlier standups, newest first. */
export function pastStandupsFixture(today: Date = new Date()): Standup[] {
  return pastDays.map(({ daysAgo, goals, ...text }) => {
    const day = daysBefore(today, daysAgo);
    const postedAt = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 9, 14);
    return {
      ...text,
      id: `standup-${daysAgo}`,
      date: toDateKey(day),
      postedAt: postedAt.toISOString(),
      goals: goals.map((goal, index) => ({ ...goal, id: `goal-${daysAgo}-${index}` })),
    };
  });
}
