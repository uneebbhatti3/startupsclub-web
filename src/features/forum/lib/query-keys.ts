/**
 * TanStack Query keys for the forum feature.
 *
 * @packageDocumentation
 */

export const forumKeys = {
  all: ["forum"] as const,
  overview: () => [...forumKeys.all, "overview"] as const,
  channels: () => [...forumKeys.all, "channels"] as const,
  messages: (channelId: string) => [...forumKeys.all, "messages", channelId] as const,
  posts: () => [...forumKeys.all, "posts"] as const,
  composer: () => [...forumKeys.all, "composer"] as const,
};
