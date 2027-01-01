"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { standupKeys } from "@/features/standup/lib/query-keys";
import { standupService } from "@/features/standup/services/standup-service";
import type {
  CreateStandupInput,
  SavedStandup,
  SaveStandupInput,
  Standup,
  TodayStandup,
} from "@/features/standup/types/standup-types";

/**
 * Mutation hooks for writing today's standup: post it, and save edits to it. Each writes the
 * result into the cached standup, so both cards update at once.
 *
 * @packageDocumentation
 */

export function usePostStandup() {
  const queryClient = useQueryClient();
  return useMutation<Standup, ApiError, CreateStandupInput>({
    mutationFn: standupService.create,
    onSuccess: (standup) => {
      queryClient.setQueryData<TodayStandup>(standupKeys.today(), (today) =>
        today ? { ...today, standup } : today,
      );
    },
  });
}

export function useSaveStandup() {
  const queryClient = useQueryClient();
  return useMutation<SavedStandup, ApiError, SaveStandupInput>({
    mutationFn: standupService.save,
    // Shared with `useToggleStandupGoal`: a save waits for ticks that are still being saved.
    scope: { id: "today-standup" },
    onSuccess: (saved) => {
      queryClient.setQueryData<TodayStandup>(standupKeys.today(), (today) =>
        today?.standup?.id === saved.id
          ? { ...today, standup: { ...today.standup, ...saved } }
          : today,
      );
    },
  });
}
