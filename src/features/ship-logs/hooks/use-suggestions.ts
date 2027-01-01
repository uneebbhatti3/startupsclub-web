"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { shipLogKeys } from "@/features/ship-logs/lib/query-keys";
import { shipLogsService } from "@/features/ship-logs/services/ship-logs-service";
import type { ShipLogSuggestion } from "@/features/ship-logs/types/ship-logs-types";

/**
 * Suspense query hook for the GitHub suggestions waiting for the member. Use it only where GitHub
 * is connected.
 *
 * @packageDocumentation
 */

export function useSuggestions(): ShipLogSuggestion[] {
  return useSuspenseQuery<ShipLogSuggestion[], ApiError>({
    queryKey: shipLogKeys.suggestions(),
    queryFn: shipLogsService.getSuggestions,
  }).data;
}
