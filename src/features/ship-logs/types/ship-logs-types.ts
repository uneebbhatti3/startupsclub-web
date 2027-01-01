/**
 * Shapes for the Ship logs pages. TO CONFIRM: the backend has not published these bodies
 * (API_CONTRACT section 6), so they are the frontend's proposal.
 *
 * @packageDocumentation
 */

/**
 * A permanent record of something the member shipped. It always comes from a confirmed GitHub
 * suggestion; members cannot add one by hand, so scores cannot be raised with made-up entries.
 */
export type ShipLog = {
  id: string;
  summary: string;
  repository: string;
  source: "github";
  /** The member's local day, `YYYY-MM-DD`: the day it was confirmed. */
  date: string;
};

export type ShipLogCommit = {
  sha: string;
  message: string;
  author: string;
  /** ISO timestamp. */
  committedAt: string;
  url: string;
};

/** Everything the detail page shows about one ship log. */
export type ShipLogDetail = ShipLog & {
  description: string | null;
  /** With its owner, for example `johndoe/invoiceflow-app`. */
  repositoryFullName: string;
  githubUrl: string;
  /** ISO timestamp. */
  confirmedAt: string;
  commits: ShipLogCommit[];
  /** Points and text come from the backend as they are. `null` before the ship log is scored. */
  score: { points: number; text: string } | null;
  /** The standup of the same day; `date` is `YYYY-MM-DD`. `null` without one. */
  standup: { date: string; goalsDone: number; goalsTotal: number } | null;
  /** Who can see it. `null` when the member has no club. */
  club: { id: string; name: string; memberCount: number } | null;
};

/** An entry suggested from GitHub commits. It is not a ship log until the member confirms it. */
export type ShipLogSuggestion = {
  id: string;
  summary: string;
  repository: string;
  /** The local day of the latest commit, `YYYY-MM-DD`. */
  date: string;
  commitMessages: string[];
};

export type GithubConnection = {
  /** `null` when GitHub is not connected. */
  login: string | null;
};

export type AcceptSuggestionInput = {
  suggestionId: string;
  /** The text to record, whether or not the member edited it. */
  summary: string;
};

export type UpdateShipLogInput = {
  id: string;
  summary: string;
  description: string | null;
};
