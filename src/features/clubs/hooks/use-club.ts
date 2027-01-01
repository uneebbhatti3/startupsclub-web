"use client";

import { queryOptions, usePrefetchQuery, useQuery, useSuspenseQuery } from "@tanstack/react-query";

import { seasonOptions } from "@/features/clubs/hooks/use-clubs";
import { clubKeys } from "@/features/clubs/lib/query-keys";
import { clubsService } from "@/features/clubs/services/clubs-service";
import type { ClubDetail, ClubMember } from "@/features/clubs/types/clubs-types";
import type { ApiError } from "@/lib/api-error";

/**
 * Hooks for the page of one club: the club with its score, and its members today. Both throw a 404
 * `ApiError` to the nearest error boundary when the club is not the member's own.
 *
 * @packageDocumentation
 */

const boardOptions = (id: string) =>
  queryOptions<ClubMember[], ApiError>({
    queryKey: clubKeys.board(id),
    queryFn: () => clubsService.getBoard(id),
  });

/**
 * The club. Suspends while it loads. Also starts loading the season and the members, which the
 * page shows only once the club is there, so they do not wait for it.
 */
export function useClub(id: string): ClubDetail {
  usePrefetchQuery(seasonOptions);
  usePrefetchQuery(boardOptions(id));
  return useSuspenseQuery<ClubDetail, ApiError>({
    queryKey: clubKeys.detail(id),
    queryFn: () => clubsService.getById(id),
  }).data;
}

/** The club's members, highest score first. Suspends while they load. */
export function useClubMembers(id: string): ClubMember[] {
  return useSuspenseQuery(boardOptions(id)).data;
}

type CheckIns = { status: "loading" } | { status: "error" } | { status: "ready"; text: string };

/**
 * How many members have posted today, for example "14 of 18". Counted from the members list, so it
 * always matches the table. Never suspends or throws, so the season card stays when the list fails.
 */
export function useCheckIns(id: string): CheckIns {
  const { data, isPending } = useQuery(boardOptions(id));
  if (data) {
    const posted = data.filter(({ hasPostedToday }) => hasPostedToday).length;
    return { status: "ready", text: `${posted} of ${data.length}` };
  }
  return { status: isPending ? "loading" : "error" };
}
