"use client";

import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { MessageItem } from "@/features/forum/components/message-item";
import { useForumOverview } from "@/features/forum/hooks/use-channels";
import { useMessages } from "@/features/forum/hooks/use-messages";
import type { Channel, Message } from "@/features/forum/types/forum-types";

/**
 * The messages of one channel, oldest at the top. It is the only part of the Forum tab that
 * scrolls. `MessageListSkeleton` is its loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

type MessageListProps = {
  channel: Channel;
  channels: Channel[];
  /** False while the Posts tab is open, when the list has no height to scroll. */
  isVisible: boolean;
  onOpenChannel: (channelId: string) => void;
  renderReplyForm: (message: Message) => ReactNode;
};

export function MessageList({
  channel,
  channels,
  isVisible,
  onOpenChannel,
  renderReplyForm,
}: MessageListProps) {
  const { messages, updatedAt } = useMessages(channel.id);
  const clubId = useForumOverview()?.clubId ?? null;
  const scroller = useRef<HTMLDivElement>(null);
  const newestId = messages.at(-1)?.id;

  // Opens at the newest message, and shows a message that was just sent.
  useLayoutEffect(() => {
    const element = scroller.current;
    if (isVisible && element) {
      element.scrollTo({ top: element.scrollHeight, behavior: "instant" });
    }
  }, [newestId, isVisible]);

  return (
    <div
      ref={scroller}
      role="region"
      aria-label={`Messages in #${channel.name}`}
      // Lets the keyboard scroll it. `relative` keeps hidden labels from making the page scroll.
      tabIndex={0}
      className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset lg:p-5"
    >
      {messages.length === 0 ? (
        <p className="text-muted-foreground">
          No messages in #{channel.name} yet. Be the first to write one.
        </p>
      ) : (
        <ul className="flex flex-col gap-5">
          {messages.map((message) => (
            <MessageItem
              key={message.id}
              message={message}
              channelId={channel.id}
              clubId={clubId}
              now={updatedAt}
              channels={channels}
              onOpenChannel={onOpenChannel}
              replyForm={renderReplyForm(message)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

export function MessageListSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading messages"
      className="flex min-h-0 flex-1 flex-col gap-5 overflow-hidden p-4 lg:p-5"
    >
      {[0, 1, 2].map((message) => (
        <div key={message} className="flex gap-3">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
