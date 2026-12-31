/**
 * Shapes for the Standups page. They follow the agreed contract (API_CONTRACT section 5, D46).
 *
 * @packageDocumentation
 */

export type StandupGoal = {
  id: string;
  text: string;
  done: boolean;
};

export type Standup = {
  id: string;
  /** The member's local day, `YYYY-MM-DD`. */
  date: string;
  /** ISO 8601, UTC. */
  postedAt: string;
  /** What the member says they finished yesterday. Typed by them, never built from goals. */
  yesterday: string | null;
  goals: StandupGoal[];
  blockers: string | null;
};

/** The member's club, whose members can see the standup. */
export type StandupClub = {
  id: string;
  name: string;
  memberCount: number;
};

export type TodayStandup = {
  /** `null` until the member posts today's standup. */
  standup: Standup | null;
  /** `null` when the member is not in a club. */
  club: StandupClub | null;
};

/** A range of local days, `YYYY-MM-DD`, both included. */
export type StandupRange = {
  from: string;
  to: string;
};

type StandupText = {
  yesterday: string | null;
  blockers: string | null;
};

export type CreateStandupInput = StandupText & {
  goals: string[];
};

export type SaveStandupInput = StandupText & {
  standupId: string;
  /** The full list. A goal with a `null` id is new; a saved goal left out is removed. */
  goals: { id: string | null; text: string; done: boolean }[];
};

/** What saving can change; the day and the time of posting stay the same. */
export type SavedStandup = Omit<Standup, "date" | "postedAt">;

export type ToggleStandupGoalInput = {
  standupId: string;
  goalId: string;
  done: boolean;
};

/** One goal row in the form, before it is sent. */
export type GoalRow = {
  /** Local id for list keys and focus; not sent to the API. */
  key: string;
  /** The saved goal's id, or `null` if this goal is not saved yet. */
  id: string | null;
  text: string;
  /** The unfinished goal from yesterday that was brought over into this row, if any. */
  fromGoalId: string | null;
};

/** What the member is typing. Ticks are not here: `done` is read from the saved standup. */
export type StandupDraft = {
  yesterday: string;
  goals: GoalRow[];
  blockers: string;
};
