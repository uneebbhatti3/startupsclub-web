import { toDateKey } from "@/features/standup/lib/standup-content";
import { clubFixture, pastStandupsFixture } from "@/features/standup/services/standup-fixtures";
import type {
  CreateStandupInput,
  SavedStandup,
  SaveStandupInput,
  Standup,
  StandupRange,
  TodayStandup,
} from "@/features/standup/types/standup-types";

/**
 * Daily standup calls. There is no standup API yet, so every function is a fixture that waits
 * briefly and returns dummy data (docs/STATE_AND_DATA.md section 3). Each names the endpoint that
 * replaces it. Nothing is stored: a refresh shows the fixture again.
 *
 * @packageDocumentation
 */

function wait(ms = 400): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

export const standupService = {
  /** Today's standup, `null` if not posted, and the club that can see it. */
  getToday: async (): Promise<TodayStandup> => {
    // FIXTURE: replace with `GET /standups/today`. Opens on "not posted".
    await wait();
    return { standup: null, club: clubFixture };
  },

  /** The member's posted standups in a range of days, newest first. Missed days are left out. */
  getRange: async ({ from, to }: StandupRange): Promise<Standup[]> => {
    // FIXTURE: replace with `GET /standups?from=&to=`. Without `userId` the API returns
    // the signed-in member's own standups.
    await wait();
    return pastStandupsFixture().filter(({ date }) => date >= from && date <= to);
  },

  /** Posts today's standup. The backend enforces one per member per day. */
  create: async ({ goals, ...text }: CreateStandupInput): Promise<Standup> => {
    // FIXTURE: replace with `POST /standups`.
    await wait();
    const now = new Date();
    return {
      ...text,
      id: newId("standup"),
      date: toDateKey(now),
      postedAt: now.toISOString(),
      goals: goals.map((goal) => ({ id: newId("goal"), text: goal, done: false })),
    };
  },

  /** Saves the edited text and goals of today's standup. */
  save: async ({ standupId, goals, ...text }: SaveStandupInput): Promise<SavedStandup> => {
    // FIXTURE: replace with `PATCH /standups/:id`.
    await wait();
    return {
      ...text,
      id: standupId,
      goals: goals.map((goal) => ({ ...goal, id: goal.id ?? newId("goal") })),
    };
  },

  /** Ticks or unticks one saved goal. */
  setGoalDone: async (): Promise<void> => {
    // FIXTURE: replace with `PATCH /standups/:id`, body `{ goalId, done }`.
    await wait(250);
  },
};
