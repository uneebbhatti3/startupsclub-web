"use client";

import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";

import { clubKeys } from "@/features/clubs/lib/query-keys";
import { clubsService } from "@/features/clubs/services/clubs-service";
import type { Club, Season } from "@/features/clubs/types/clubs-types";
import type { ApiError } from "@/lib/api-error";

/**
 * Hooks for the running season, its clubs, and the member's own club. The member's club comes from
 * the list, which says where they stand in each club.
 *
 * @packageDocumentation
 */

export const seasonOptions = queryOptions<Season | null, ApiError>({
  queryKey: clubKeys.season(),
  queryFn: clubsService.getSeason,
});

const clubsOptions = queryOptions<Club[], ApiError>({
  queryKey: clubKeys.list(),
  queryFn: clubsService.getAll,
});

/** The season, or `null` between seasons. Suspends while it loads. */
export function useSeason(): Season | null {
  return useSuspenseQuery(seasonOptions).data;
}

/** Every club this season. Suspends while they load. */
export function useClubs(): Club[] {
  return useSuspenseQuery(clubsOptions).data;
}

type ClubsHeaderData = {
  isLoading: boolean;
  /** `null` between seasons, while loading, and if the season could not be loaded. */
  season: Season | null;
  /** `null` without a club, while loading, and if the clubs could not be loaded. */
  myClub: Club | null;
};

/** What the page header shows. Never suspends or throws, so the title stays when loading fails. */
export function useClubsHeader(): ClubsHeaderData {
  const season = useQuery(seasonOptions);
  const clubs = useQuery(clubsOptions);
  return {
    isLoading: season.isPending,
    season: season.data ?? null,
    myClub: clubs.data?.find(({ membership }) => membership === "member") ?? null,
  };
}
