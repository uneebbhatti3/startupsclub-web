"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { shipLogKeys } from "@/features/ship-logs/lib/query-keys";
import { shipLogsService } from "@/features/ship-logs/services/ship-logs-service";
import type { ShipLogDetail } from "@/features/ship-logs/types/ship-logs-types";

/**
 * Suspense query hook for one ship log with its commits. Throws a 404 `ApiError` to the nearest
 * error boundary when the ship log does not exist.
 *
 * @packageDocumentation
 */

export function useShipLog(id: string): ShipLogDetail {
  return useSuspenseQuery<ShipLogDetail, ApiError>({
    queryKey: shipLogKeys.detail(id),
    queryFn: () => shipLogsService.getById(id),
  }).data;
}
