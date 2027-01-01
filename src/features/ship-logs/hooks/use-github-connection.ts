"use client";

import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { shipLogKeys } from "@/features/ship-logs/lib/query-keys";
import { shipLogsService } from "@/features/ship-logs/services/ship-logs-service";
import type { GithubConnection } from "@/features/ship-logs/types/ship-logs-types";

/**
 * Hooks for the member's GitHub connection: reading it, and connecting. The connection is a
 * fixture until account linking is confirmed.
 *
 * @packageDocumentation
 */

const connectionOptions = queryOptions<GithubConnection, ApiError>({
  queryKey: shipLogKeys.githubConnection(),
  queryFn: shipLogsService.getGithubConnection,
});

/** The connection. Suspends while it is being checked. */
export function useGithubConnection(): GithubConnection {
  return useSuspenseQuery(connectionOptions).data;
}

/**
 * The connected account, or `null` if there is none, while checking, and if the check fails.
 * Never suspends, so the page header does not wait for it.
 */
export function useGithubLogin(): string | null {
  return useQuery(connectionOptions).data?.login ?? null;
}

/** `onConnected` runs just before the connect card is replaced by the page. */
export function useConnectGithub(onConnected: (connection: GithubConnection) => void) {
  const queryClient = useQueryClient();
  return useMutation<GithubConnection, ApiError, void>({
    mutationFn: shipLogsService.connectGithub,
    onSuccess: (connection) => {
      onConnected(connection);
      queryClient.setQueryData(shipLogKeys.githubConnection(), connection);
    },
  });
}
