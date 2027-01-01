"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { clubKeys } from "@/features/clubs/lib/query-keys";
import { clubsService } from "@/features/clubs/services/clubs-service";
import type { Club } from "@/features/clubs/types/clubs-types";
import type { ApiError } from "@/lib/api-error";

/**
 * Mutation hook for asking to join a club. `mutate` takes the club's id. The card changes only
 * after the call succeeds.
 *
 * @packageDocumentation
 */

export function useRequestToJoin() {
  const queryClient = useQueryClient();
  return useMutation<Club, ApiError, string>({
    mutationFn: clubsService.requestToJoin,
    onSuccess: (club) => {
      queryClient.setQueryData<Club[]>(clubKeys.list(), (clubs) =>
        clubs?.map((item) => (item.id === club.id ? club : item)),
      );
    },
  });
}
