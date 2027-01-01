"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { forumKeys } from "@/features/forum/lib/query-keys";
import { forumService } from "@/features/forum/services/forum-service";
import type { Message } from "@/features/forum/types/forum-types";

/**
 * Suspense query hook for one channel's messages with their replies, oldest first.
 *
 * @packageDocumentation
 */

type ChannelMessages = {
  messages: Message[];
  /** When the messages last changed. "4m ago" is counted from here. */
  updatedAt: Date;
};

export function useMessages(channelId: string): ChannelMessages {
  const { data, dataUpdatedAt } = useSuspenseQuery<Message[], ApiError>({
    queryKey: forumKeys.messages(channelId),
    queryFn: () => forumService.getMessages(channelId),
  });
  return { messages: data, updatedAt: new Date(dataUpdatedAt) };
}
