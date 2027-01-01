"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { standupKeys } from "@/features/standup/lib/query-keys";
import { standupService } from "@/features/standup/services/standup-service";
import type { TodayStandup } from "@/features/standup/types/standup-types";

/**
 * Suspense query hook for the signed-in member's standup today. Both cards on the page read it,
 * so posting or ticking a goal updates them together.
 *
 * @packageDocumentation
 */

export function useTodayStandup(): TodayStandup {
  return useSuspenseQuery<TodayStandup, ApiError>({
    queryKey: standupKeys.today(),
    queryFn: standupService.getToday,
    // FIXTURE: with the API use `0` (docs/STATE_AND_DATA.md section 5). Refetching the fixture,
    // for example on window focus, would erase a posted standup.
    staleTime: Infinity,
  }).data;
}
