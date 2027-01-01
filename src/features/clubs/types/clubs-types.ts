/**
 * Shapes for the Clubs pages. TO CONFIRM: the backend has not published these bodies
 * (API_CONTRACT sections 7 and 8), so they are the frontend's proposal. Scores and ranks are shown
 * exactly as they arrive and never calculated here.
 *
 * @packageDocumentation
 */

/** `GET /seasons/current`. */
export type Season = {
  number: number;
  week: number;
  weeks: number;
  daysLeft: number;
  /** How much of the season has passed, 0 to 100. */
  progressPercent: number;
  /** Members can ask to join only in the first three days of a season. */
  isJoinOpen: boolean;
};

/** One club in `GET /clubs`. */
export type Club = {
  id: string;
  name: string;
  description: string;
  leader: { id: string; name: string };
  memberCount: number;
  maxMembers: number;
  /** The signed-in member's place in this club. `null` when they have none and have not asked. */
  membership: "member" | "requested" | null;
};

export type ScorePart = {
  key: "consistency" | "completion" | "shipping" | "milestones" | "support";
  points: number;
  maxPoints: number;
};

/** `GET /clubs/:id`. Only the member's own club can be opened. */
export type ClubDetail = Club & {
  rank: number;
  /** This week's score out of 100. */
  score: number;
  scoreParts: ScorePart[];
};

/** One row of `GET /clubs/:id/board`, which is sorted by score, highest first. */
export type ClubMember = {
  id: string;
  name: string;
  /** `null` when the member has no project yet. */
  project: string | null;
  isLeader: boolean;
  /** The signed-in member. */
  isMe: boolean;
  hasPostedToday: boolean;
  streakDays: number;
  score: number;
};

export type LeaderboardEntry = {
  clubId: string;
  name: string;
  rank: number;
  memberCount: number;
  maxMembers: number;
  score: number;
};

/** The contract has no endpoint for this yet. */
export type Leaderboard = {
  /** Up to 10 clubs, by rank. */
  top: LeaderboardEntry[];
  /** The member's own club, whether or not it is in `top`. `null` without a club. */
  myClub: LeaderboardEntry | null;
};
