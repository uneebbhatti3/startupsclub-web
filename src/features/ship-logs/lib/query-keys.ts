/**
 * TanStack Query keys for the ship logs feature.
 *
 * @packageDocumentation
 */

export const shipLogKeys = {
  all: ["ship-logs"] as const,
  list: () => [...shipLogKeys.all, "list"] as const,
  detail: (id: string) => [...shipLogKeys.all, "detail", id] as const,
  suggestions: () => [...shipLogKeys.all, "suggestions"] as const,
  githubConnection: () => [...shipLogKeys.all, "github-connection"] as const,
};
