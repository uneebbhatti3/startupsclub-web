"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { standupKeys } from "@/features/standup/lib/query-keys";
import { standupService } from "@/features/standup/services/standup-service";
import type { TodayStandup, ToggleStandupGoalInput } from "@/features/standup/types/standup-types";

/**
 * Mutation hook for ticking a goal of today's standup. The tick shows at once (US-D2) and is put
 * back if saving fails. Only that goal is put back, so other changes made meanwhile are kept.
 *
 * @packageDocumentation
 */

function withGoalDone(
  today: TodayStandup | undefined,
  { standupId, goalId, done }: ToggleStandupGoalInput,
): TodayStandup | undefined {
  if (today?.standup?.id !== standupId) {
    return today;
  }
  const goals = today.standup.goals.map((goal) => (goal.id === goalId ? { ...goal, done } : goal));
  return { ...today, standup: { ...today.standup, goals } };
}

export function useToggleStandupGoal() {
  const queryClient = useQueryClient();

  function setDone(input: ToggleStandupGoalInput) {
    queryClient.setQueryData<TodayStandup>(standupKeys.today(), (today) =>
      withGoalDone(today, input),
    );
  }

  return useMutation<void, ApiError, ToggleStandupGoalInput>({
    mutationFn: standupService.setGoalDone,
    scope: { id: "today-standup" },
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: standupKeys.today() });
      setDone(input);
    },
    onError: (_error, input) => setDone({ ...input, done: !input.done }),
  });
}
