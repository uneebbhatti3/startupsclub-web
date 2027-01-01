/**
 * TanStack Query keys for the clubs feature.
 *
 * @packageDocumentation
 */

export const clubKeys = {
  all: ["clubs"] as const,
  season: () => [...clubKeys.all, "season"] as const,
  list: () => [...clubKeys.all, "list"] as const,
  detail: (id: string) => [...clubKeys.all, "detail", id] as const,
  board: (id: string) => [...clubKeys.all, "board", id] as const,
  leaderboard: () => [...clubKeys.all, "leaderboard"] as const,
};
