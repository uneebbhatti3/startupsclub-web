"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import { clubKeys } from "@/features/clubs/lib/query-keys";
import { clubsService } from "@/features/clubs/services/clubs-service";
import type { Leaderboard } from "@/features/clubs/types/clubs-types";
import type { ApiError } from "@/lib/api-error";

/**
 * Suspense query hook for the club leaderboard.
 *
 * @packageDocumentation
 */

export function useLeaderboard(): Leaderboard {
  return useSuspenseQuery<Leaderboard, ApiError>({
    queryKey: clubKeys.leaderboard(),
    queryFn: clubsService.getLeaderboard,
  }).data;
}
