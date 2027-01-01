"use client";

import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { standupKeys } from "@/features/standup/lib/query-keys";
import { recentRange } from "@/features/standup/lib/standup-content";
import { standupService } from "@/features/standup/services/standup-service";
import type { Standup, StandupGoal } from "@/features/standup/types/standup-types";

/**
 * Query hooks for the days before today: the list for "Last 7 days", and yesterday's unfinished
 * goals for the form. Both share one request.
 *
 * @packageDocumentation
 */

function recentStandupsOptions(today: Date) {
  const range = recentRange(today);
  return queryOptions<Standup[], ApiError>({
    queryKey: standupKeys.list(range),
    queryFn: () => standupService.getRange(range),
    // FIXTURE: with the API, remove this line to use the default stale time.
    staleTime: Infinity,
  });
}

/** The posted standups of the six days before `today`. Suspends while loading. */
export function useRecentStandups(today: Date): Standup[] {
  return useSuspenseQuery(recentStandupsOptions(today)).data;
}

/**
 * Yesterday's goals that were not done. Empty while loading and if loading fails: they are only an
 * offer, so they never block the form.
 */
export function useUnfinishedGoals(today: Date): StandupGoal[] {
  const { data } = useQuery(recentStandupsOptions(today));
  const yesterday = recentRange(today).to;
  const standup = data?.find(({ date }) => date === yesterday);
  return standup ? standup.goals.filter((goal) => !goal.done) : [];
}
