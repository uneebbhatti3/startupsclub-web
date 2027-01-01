import type { Club, ScorePart, Season } from "@/features/clubs/types/clubs-types";

/**
 * Limits and text helpers for the Clubs pages.
 *
 * @packageDocumentation
 */

export const clubLimits = {
  members: 20,
} as const;

/** For example "18 / 20". */
export function formatMemberCount(memberCount: number, maxMembers: number): string {
  return `${memberCount} / ${maxMembers}`;
}

/**
 * Why the member cannot ask to join a club now, and when they can.
 *
 * @returns `null` when they can.
 */
export function getJoinNotice(season: Season | null, hasClub: boolean): string | null {
  if (!season) {
    return "Joining is closed until the next season starts.";
  }
  const nextWindow = `Requests open for three days when Season ${season.number + 1} starts.`;
  if (hasClub) {
    return `You can join one club per season. ${nextWindow}`;
  }
  return season.isJoinOpen ? null : `Joining is closed for Season ${season.number}. ${nextWindow}`;
}

export type ClubAction = "view" | "requested" | "full" | "request";

/** What a club's card offers. The first match wins, so a full club says so even to members of another. */
export function getClubAction(club: Club): ClubAction {
  if (club.membership === "member") {
    return "view";
  }
  if (club.membership === "requested") {
    return "requested";
  }
  return club.memberCount >= club.maxMembers ? "full" : "request";
}

export const scorePartLabels: Record<ScorePart["key"], string> = {
  consistency: "Consistency",
  completion: "Completion",
  shipping: "Shipping",
  milestones: "Milestones",
  support: "Support",
};

/** "1 day remaining" / "15 days remaining". */
export function formatDaysLeft(days: number): string {
  return `${days} ${days === 1 ? "day" : "days"} remaining`;
}
