import {
  clubMembersFixture,
  clubScoreFixture,
  clubsFixture,
  leaderboardFixture,
  seasonFixture,
} from "@/features/clubs/services/clubs-fixtures";
import type {
  Club,
  ClubDetail,
  ClubMember,
  Leaderboard,
  Season,
} from "@/features/clubs/types/clubs-types";
import { ApiError } from "@/lib/api-error";

/**
 * Club and season calls. There is no clubs API yet, so every function is a fixture that waits
 * briefly and returns dummy data (docs/STATE_AND_DATA.md section 3). Each names the endpoint that
 * replaces it. Join requests are kept in memory, so they last while the member moves between pages
 * and are gone after a refresh.
 *
 * @packageDocumentation
 */

const leaderboardSize = 10;

// FIXTURE: stands in for the backend's stored join requests; delete it when the API exists.
const requestedClubIds = new Set<string>();

function wait(ms = 400): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function currentClubs(): Club[] {
  return clubsFixture.map((club) =>
    requestedClubIds.has(club.id) ? { ...club, membership: "requested" } : club,
  );
}

function findClub(id: string): Club {
  const club = currentClubs().find((item) => item.id === id);
  if (!club) {
    throw new ApiError({ status: 404, code: "CLUB_NOT_FOUND", message: "Club not found" });
  }
  return club;
}

/** Only the member's own club can be opened; any other looks as if it does not exist. */
function findOwnClub(id: string): Club {
  const club = findClub(id);
  if (club.membership !== "member") {
    throw new ApiError({ status: 404, code: "CLUB_NOT_FOUND", message: "Club not found" });
  }
  return club;
}

export const clubsService = {
  /** The running season, or `null` between seasons. */
  getSeason: async (): Promise<Season | null> => {
    // FIXTURE: replace with `GET /seasons/current` (body TO CONFIRM).
    await wait();
    return seasonFixture;
  },

  /** This season's clubs, with the member's place in each. */
  getAll: async (): Promise<Club[]> => {
    // FIXTURE: replace with `GET /clubs` (body TO CONFIRM).
    await wait();
    return currentClubs();
  },

  /** The top clubs by rank, and the member's own. */
  getLeaderboard: async (): Promise<Leaderboard> => {
    // FIXTURE: the contract has no endpoint for the leaderboard (TO CONFIRM).
    await wait();
    const ownClub = clubsFixture.find(({ membership }) => membership === "member");
    return {
      top: leaderboardFixture.slice(0, leaderboardSize),
      myClub: leaderboardFixture.find(({ clubId }) => clubId === ownClub?.id) ?? null,
    };
  },

  /** The member's own club with its score. Rejects with a 404 for any other. */
  getById: async (id: string): Promise<ClubDetail> => {
    // FIXTURE: replace with `GET /clubs/:id` (body TO CONFIRM).
    await wait();
    return { ...findOwnClub(id), ...clubScoreFixture };
  },

  /** The members of the member's own club today, highest score first. */
  getBoard: async (id: string): Promise<ClubMember[]> => {
    // FIXTURE: replace with `GET /clubs/:id/board` (body TO CONFIRM).
    await wait();
    findOwnClub(id);
    return clubMembersFixture;
  },

  /** Asks the club's leader to let the member in. Returns the club, now "requested". */
  requestToJoin: async (id: string): Promise<Club> => {
    // FIXTURE: replace with `POST /clubs/:id/join-requests`, no body (TO CONFIRM).
    await wait();
    const club = findClub(id);
    requestedClubIds.add(id);
    return { ...club, membership: "requested" };
  },
};
