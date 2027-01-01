"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { withReaction } from "@/features/forum/lib/forum-content";
import { updateCachedList } from "@/features/forum/lib/update-cached-list";
import { forumKeys } from "@/features/forum/lib/query-keys";
import { forumService } from "@/features/forum/services/forum-service";
import type {
  Message,
  ReactInput,
  Reply,
  SendMessageInput,
  SendReplyInput,
} from "@/features/forum/types/forum-types";

/**
 * Mutation hooks for channel messages. Messages and replies appear only after they are saved.
 * Reactions change at once and go back if saving fails.
 *
 * @packageDocumentation
 */

function updateMessages(
  queryClient: QueryClient,
  channelId: string,
  update: (messages: Message[]) => Message[],
) {
  return updateCachedList(queryClient, forumKeys.messages(channelId), update);
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation<Message, ApiError, SendMessageInput>({
    mutationFn: forumService.sendMessage,
    onSuccess: (message, { channelId }) =>
      updateMessages(queryClient, channelId, (messages) => [...messages, message]),
  });
}

export function useSendReply() {
  const queryClient = useQueryClient();
  return useMutation<Reply, ApiError, SendReplyInput>({
    mutationFn: forumService.sendReply,
    onSuccess: (reply, { channelId, messageId }) =>
      updateMessages(queryClient, channelId, (messages) =>
        messages.map((message) =>
          message.id === messageId ? { ...message, replies: [...message.replies, reply] } : message,
        ),
      ),
  });
}

/** One per message. Quick clicks are saved one after the other, so the last one wins. */
export function useReact(messageId: string) {
  const queryClient = useQueryClient();

  function setReaction({ channelId, kind }: ReactInput, isMine: boolean) {
    return updateMessages(queryClient, channelId, (messages) =>
      messages.map((message) =>
        message.id === messageId ? withReaction(message, kind, isMine) : message,
      ),
    );
  }

  return useMutation<void, ApiError, ReactInput>({
    scope: { id: `forum-reaction-${messageId}` },
    mutationFn: forumService.react,
    onMutate: (input) => setReaction(input, input.isMine),
    onError: (_error, input) => setReaction(input, !input.isMine),
  });
}
