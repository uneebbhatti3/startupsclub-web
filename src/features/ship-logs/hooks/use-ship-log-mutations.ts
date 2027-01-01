"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { shipLogKeys } from "@/features/ship-logs/lib/query-keys";
import { shipLogsService } from "@/features/ship-logs/services/ship-logs-service";
import type {
  AcceptSuggestionInput,
  ShipLog,
  ShipLogDetail,
  ShipLogSuggestion,
  UpdateShipLogInput,
} from "@/features/ship-logs/types/ship-logs-types";

/**
 * Mutation hooks for ship logs: confirm a GitHub suggestion, dismiss it, or edit the text of a
 * ship log. What is on the page changes only after the call succeeds, because a ship log is a
 * permanent record.
 *
 * The confirm and dismiss hooks take a callback that runs on success, just before the lists
 * change. It is set on the hook and not on `mutate`, because TanStack Query skips `mutate`
 * callbacks once the component is gone, and a confirmed or dismissed card is removed by its own
 * success.
 *
 * @packageDocumentation
 */

/** Changes the cached list. Does nothing if it is not loaded, as it will then load up to date. */
function updateList(queryClient: QueryClient, update: (shipLogs: ShipLog[]) => ShipLog[]) {
  queryClient.setQueryData<ShipLog[]>(
    shipLogKeys.list(),
    (shipLogs) => shipLogs && update(shipLogs),
  );
}

function removeSuggestion(queryClient: QueryClient, suggestionId: string) {
  queryClient.setQueryData<ShipLogSuggestion[]>(shipLogKeys.suggestions(), (suggestions) =>
    suggestions?.filter(({ id }) => id !== suggestionId),
  );
}

export function useAcceptSuggestion(onAccepted: (shipLog: ShipLogDetail) => void) {
  const queryClient = useQueryClient();
  return useMutation<ShipLogDetail, ApiError, AcceptSuggestionInput>({
    mutationFn: shipLogsService.accept,
    onSuccess: (shipLog, { suggestionId }) => {
      onAccepted(shipLog);
      removeSuggestion(queryClient, suggestionId);
      updateList(queryClient, (shipLogs) => [shipLog, ...shipLogs]);
      queryClient.setQueryData(shipLogKeys.detail(shipLog.id), shipLog);
    },
  });
}

/** `mutate` takes the suggestion's id. */
export function useDismissSuggestion(onDismissed: () => void) {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, string>({
    mutationFn: shipLogsService.dismiss,
    onSuccess: (_result, suggestionId) => {
      onDismissed();
      removeSuggestion(queryClient, suggestionId);
    },
  });
}

export function useUpdateShipLog() {
  const queryClient = useQueryClient();
  return useMutation<ShipLogDetail, ApiError, UpdateShipLogInput>({
    mutationFn: shipLogsService.update,
    onSuccess: (shipLog) => {
      queryClient.setQueryData(shipLogKeys.detail(shipLog.id), shipLog);
      updateList(queryClient, (shipLogs) =>
        shipLogs.map((item) => (item.id === shipLog.id ? shipLog : item)),
      );
    },
  });
}
