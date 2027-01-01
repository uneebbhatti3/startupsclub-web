"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { shipLogKeys } from "@/features/ship-logs/lib/query-keys";
import { shipLogsService } from "@/features/ship-logs/services/ship-logs-service";
import type { ShipLog } from "@/features/ship-logs/types/ship-logs-types";

/**
 * Suspense query hook for the signed-in member's confirmed ship logs, newest first.
 *
 * @packageDocumentation
 */

export function useShipLogs(): ShipLog[] {
  return useSuspenseQuery<ShipLog[], ApiError>({
    queryKey: shipLogKeys.list(),
    queryFn: shipLogsService.getAll,
  }).data;
}
