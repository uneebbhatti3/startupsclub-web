/**
 * Shapes for the member dashboard (`GET /me/dashboard`, API_CONTRACT section 9). The backend has
 * not published this body yet, so everything here is the frontend's proposal and TO CONFIRM
 * (D46, listed in docs/PROGRESS.md). Scores always come from the API; the frontend never
 * calculates one.
 *
 * @packageDocumentation
 */

export type StandupItem = {
  id: string;
  text: string;
  done: boolean;
};

export type TodayStandup = {
  id: string;
  /** ISO 8601, UTC. */
  postedAt: string;
  items: StandupItem[];
  blockers: string | null;
};

export type SeasonSummary = {
  number: number;
  week: number;
  weeks: number;
};

export type StreakSummary = {
  /** Days in a row with a posted standup, including today if posted. */
  current: number;
  longestThisSeason: number;
};

/** The member's weekly score out of 100, with the two parts the dashboard shows. */
export type WeeklyScore = {
  score: number;
  /** Points gained or lost since last week; may be zero or negative. */
  changeFromLastWeek: number;
  consistency: number;
  completion: number;
};

export type ClubRank = {
  id: string;
  name: string;
  rank: number;
  clubCount: number;
  averageScore: number;
  memberCount: number;
};

export type ShipLogSummary = {
  confirmed: number;
  /** GitHub suggestions the member has not confirmed yet. */
  waiting: number;
};

export type DailyScore = {
  /** Local calendar date, `YYYY-MM-DD`. */
  date: string;
  /** Rolling score out of 100 on that day. */
  score: number;
};

export type ActivityStatus = "posted" | "pending" | "shipped";

/** One row of recent activity, by the member or someone in their club. */
export type ActivityEntry = {
  id: string;
  event: string;
  detail: string;
  status: ActivityStatus;
  /** ISO 8601, UTC. */
  occurredAt: string;
  /** Set on the member's own standup rows, so today's row can follow the live ticks. */
  standupId: string | null;
};

export type Dashboard = {
  /** `null` until the member posts today's standup. */
  today: TodayStandup | null;
  /** `null` between seasons. */
  season: SeasonSummary | null;
  streak: StreakSummary;
  /** `null` until the member has a first score. */
  weeklyScore: WeeklyScore | null;
  /** `null` when the member is not in a club this season. */
  club: ClubRank | null;
  shipLogs: ShipLogSummary;
  /** The last 14 days, oldest first; empty until the first score. */
  dailyScores: DailyScore[];
  /** The latest few, newest first. */
  recentActivity: ActivityEntry[];
};

/** Tick or untick one item of today's standup. */
export type ToggleStandupItemInput = {
  standupId: string;
  itemId: string;
  done: boolean;
};
