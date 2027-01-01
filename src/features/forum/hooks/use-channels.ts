"use client";

import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { forumKeys } from "@/features/forum/lib/query-keys";
import { forumService } from "@/features/forum/services/forum-service";
import type { Channel, ForumOverview } from "@/features/forum/types/forum-types";

/**
 * Hooks for the channel list, its unread dots, and the numbers in the page header.
 *
 * @packageDocumentation
 */

/** Never suspends, so the page title does not wait for it. `undefined` until it has loaded. */
export function useForumOverview(): ForumOverview | undefined {
  return useQuery<ForumOverview, ApiError>({
    queryKey: forumKeys.overview(),
    queryFn: forumService.getOverview,
  }).data;
}

export function useChannels(): Channel[] {
  return useSuspenseQuery<Channel[], ApiError>({
    queryKey: forumKeys.channels(),
    queryFn: forumService.getChannels,
  }).data;
}

/**
 * Clears a channel's unread dot at once. `mutate` takes the channel's id. If saving fails the dot
 * comes back, which is the message: the channel still counts as unread.
 */
export function useMarkChannelRead() {
  const queryClient = useQueryClient();

  async function setUnread(channelId: string, hasUnread: boolean) {
    await queryClient.cancelQueries({ queryKey: forumKeys.channels() });
    queryClient.setQueryData<Channel[]>(forumKeys.channels(), (channels) =>
      channels?.map((channel) => (channel.id === channelId ? { ...channel, hasUnread } : channel)),
    );
  }

  return useMutation<void, ApiError, string>({
    mutationFn: forumService.markChannelRead,
    onMutate: (channelId) => setUnread(channelId, false),
    onError: (_error, channelId) => setUnread(channelId, true),
  });
}
