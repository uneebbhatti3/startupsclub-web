"use client";

import { Hash, Lock } from "lucide-react";
import { Suspense, useState } from "react";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChannelList } from "@/features/forum/components/channel-list";
import { ForumErrorBoundary } from "@/features/forum/components/forum-error-boundary";
import { emptyDraft, MessageForm } from "@/features/forum/components/message-form";
import type { Draft } from "@/features/forum/components/message-form";
import { MessageList, MessageListSkeleton } from "@/features/forum/components/message-list";
import { useChannels, useMarkChannelRead } from "@/features/forum/hooks/use-channels";
import { useSendMessage, useSendReply } from "@/features/forum/hooks/use-message-mutations";
import {
  formatCount,
  MAX_MESSAGE_LENGTH,
  MAX_REPLY_LENGTH,
} from "@/features/forum/lib/forum-content";
import type { Message } from "@/features/forum/types/forum-types";

/**
 * The Forum tab: the channels beside one channel's messages, in a card that fills the screen. It
 * keeps what the member has typed for every channel and reply, so switching loses nothing.
 * `ChannelsTabSkeleton` is its loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

/** The height left under the top bar, the page title and the tabs. Only the messages scroll. */
const cardLayout =
  "h-[calc(100svh-13.5rem)] min-h-112 gap-0 py-0 md:h-[calc(100svh-16rem)] lg:grid lg:grid-cols-12";
const channelLayout = "flex min-h-0 min-w-0 flex-1 flex-col lg:col-span-9";

type ChannelsTabProps = {
  isVisible: boolean;
  /** Tells screen readers what happened. */
  onAnnounce: (message: string) => void;
};

export function ChannelsTab({ isVisible, onAnnounce }: ChannelsTabProps) {
  const channels = useChannels();
  const markRead = useMarkChannelRead();
  const sendMessage = useSendMessage();
  const sendReply = useSendReply();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /** By the id of the channel, or of the message that is replied to. */
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});

  const channel =
    channels.find(({ id }) => id === selectedId) ??
    channels.find(({ name }) => name === "general") ??
    channels[0];
  if (!channel) {
    return <p className="text-muted-foreground">There are no channels yet.</p>;
  }
  const draft = drafts[channel.id] ?? emptyDraft;
  const ChannelIcon = channel.isPrivate ? Lock : Hash;

  function setDraft(id: string, value: Draft) {
    setDrafts((current) => ({ ...current, [id]: value }));
  }

  function openChannel(channelId: string) {
    setSelectedId(channelId);
    if (channels.find(({ id }) => id === channelId)?.hasUnread) {
      markRead.mutate(channelId);
    }
  }

  /** The draft keeps its text until the call succeeds, also when the member leaves the channel. */
  async function send(id: string, value: Draft, call: () => Promise<unknown>, done: string) {
    setDraft(id, { ...value, status: "sending" });
    try {
      await call();
      setDraft(id, emptyDraft);
      onAnnounce(done);
    } catch {
      setDraft(id, { ...value, status: "failed" });
    }
  }

  function renderReplyForm({ id, author }: Message, channelId: string) {
    const replyDraft = drafts[id] ?? emptyDraft;
    const text = replyDraft.text.trim();
    return (
      <MessageForm
        label={`Reply to ${author.name}`}
        maxLength={MAX_REPLY_LENGTH}
        draft={replyDraft}
        autoFocus
        onChange={(value) => setDraft(id, value)}
        onSend={() =>
          void send(
            id,
            replyDraft,
            () => sendReply.mutateAsync({ channelId, messageId: id, text }),
            `Reply sent: ${text}`,
          )
        }
      />
    );
  }

  const text = draft.text.trim();

  return (
    <Card className={cardLayout}>
      <ChannelList channels={channels} selected={channel} onSelect={openChannel} />
      <section aria-labelledby="channel-title" className={channelLayout}>
        <header className="flex items-center justify-between gap-3 border-b px-4 py-3 lg:px-5">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2">
            <h2 id="channel-title" className="flex items-center gap-2 text-base font-semibold">
              <ChannelIcon aria-hidden="true" className="size-4 text-muted-foreground" />
              {channel.name}
            </h2>
            <p className="text-muted-foreground">
              <span aria-hidden="true" className="max-sm:hidden">
                ·{" "}
              </span>
              {channel.description}
            </p>
          </div>
          <p className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {formatCount(channel.memberCount, "member", "members")}
          </p>
        </header>

        <ForumErrorBoundary
          key={channel.id}
          title="Could not load the messages"
          className="m-4 w-auto"
        >
          <Suspense fallback={<MessageListSkeleton />}>
            <MessageList
              channel={channel}
              channels={channels}
              isVisible={isVisible}
              onOpenChannel={openChannel}
              renderReplyForm={(message) => renderReplyForm(message, channel.id)}
            />
          </Suspense>
        </ForumErrorBoundary>

        <div className="mt-auto border-t p-3 lg:p-4">
          <MessageForm
            key={channel.id}
            label={`Message #${channel.name}`}
            maxLength={MAX_MESSAGE_LENGTH}
            draft={draft}
            canAttach
            onChange={(value) => setDraft(channel.id, value)}
            onSend={() =>
              void send(
                channel.id,
                draft,
                () =>
                  sendMessage.mutateAsync({
                    channelId: channel.id,
                    text,
                    shipLogId: draft.shipLog?.id ?? null,
                  }),
                `Message sent: ${text}`,
              )
            }
          />
        </div>
      </section>
    </Card>
  );
}

export function ChannelsTabSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading channels" className={cardLayout}>
      <div className="border-b bg-sidebar p-3 lg:col-span-3 lg:border-r lg:border-b-0">
        <Skeleton className="h-9 lg:hidden" />
        <div className="flex flex-col gap-3 max-lg:hidden">
          {[0, 1, 2, 3, 4].map((channel) => (
            <Skeleton key={channel} className="h-7" />
          ))}
        </div>
      </div>
      <div className={channelLayout}>
        <div className="border-b px-4 py-3 lg:px-5">
          <Skeleton className="h-6 w-56" />
        </div>
        <MessageListSkeleton />
      </div>
    </Card>
  );
}
