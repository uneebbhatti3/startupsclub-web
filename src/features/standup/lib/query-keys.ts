import type { StandupRange } from "@/features/standup/types/standup-types";

/**
 * TanStack Query keys for the standup feature.
 *
 * @packageDocumentation
 */

export const standupKeys = {
  all: ["standups"] as const,
  today: () => [...standupKeys.all, "today"] as const,
  list: (range: StandupRange) => [...standupKeys.all, "list", range] as const,
};
