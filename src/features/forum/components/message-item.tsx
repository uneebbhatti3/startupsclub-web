"use client";

import { CornerDownRight, Eye, Rocket } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { MemberAvatar } from "@/features/forum/components/member-avatar";
import { MessageReplies } from "@/features/forum/components/message-replies";
import { MessageText } from "@/features/forum/components/message-text";
import { ShipLogAttachment } from "@/features/forum/components/ship-log-attachment";
import { useReact } from "@/features/forum/hooks/use-message-mutations";
import { formatCount, formatMessageTime, formatTimeAgo } from "@/features/forum/lib/forum-content";
import type { Channel, Message } from "@/features/forum/types/forum-types";

/**
 * One message: who wrote it and when, the text, the reactions, and the replies when opened.
 *
 * @packageDocumentation
 */

const reactionStyles = {
  rocket: { label: "Rocket", Icon: Rocket },
  eye: { label: "Eye", Icon: Eye },
} as const;

type MessageItemProps = {
  message: Message;
  channelId: string;
  /** The member's own club, whose badge is filled. */
  clubId: string | null;
  now: Date;
  channels: Channel[];
  onOpenChannel: (channelId: string) => void;
  /** The box to reply, shown under the replies. */
  replyForm: ReactNode;
};

export function MessageItem({
  message,
  channelId,
  clubId,
  now,
  channels,
  onOpenChannel,
  replyForm,
}: MessageItemProps) {
  const { id, author, text, createdAt, shipLog, reactions, replies } = message;
  const [isOpen, setIsOpen] = useState(false);
  const repliesId = useId();
  const react = useReact(id);
  const lastReply = replies.at(-1);
  const replyBox = useRef<HTMLDivElement>(null);

  // Keeps the box in view while the member is replying: when it opens, and when a reply is added.
  useEffect(() => {
    if (isOpen && replyBox.current?.contains(document.activeElement)) {
      replyBox.current.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [isOpen, replies.length]);

  return (
    <li className="flex gap-3">
      <MemberAvatar name={author.name} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="font-medium break-words">{author.name}</span>
          {author.club ? (
            <Badge
              variant={author.isClubLeader || author.club.id === clubId ? "secondary" : "outline"}
            >
              {author.isClubLeader ? "Club Leader" : author.club.name}
            </Badge>
          ) : null}
          <time dateTime={createdAt} className="text-xs text-muted-foreground tabular-nums">
            {formatMessageTime(createdAt, now)}
          </time>
        </div>

        <MessageText text={text} channels={channels} onOpenChannel={onOpenChannel} />
        {shipLog ? <ShipLogAttachment shipLog={shipLog} /> : null}

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {/* A reaction nobody used has no border, so its icon lines up with the text. */}
          <div className="flex gap-1.5 has-[>[data-empty=true]:first-child]:-ml-2.5">
            {reactions.map(({ kind, count, isMine }) => {
              const { label, Icon } = reactionStyles[kind];
              return (
                <Toggle
                  key={kind}
                  variant={count > 0 ? "outline" : "default"}
                  size="sm"
                  pressed={isMine}
                  aria-label={`${label}, ${formatCount(count, "reaction", "reactions")}`}
                  className="h-8 rounded-full border text-xs text-muted-foreground tabular-nums shadow-none aria-pressed:border-primary-text aria-pressed:bg-accent aria-pressed:text-primary-text data-[empty=true]:border-transparent sm:h-7 sm:min-w-7"
                  data-empty={count === 0}
                  onPressedChange={(pressed) =>
                    react.mutate({ channelId, messageId: id, kind, isMine: pressed })
                  }
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                  {count > 0 ? count : null}
                </Toggle>
              );
            })}
          </div>
          <Button
            variant={lastReply ? "outline" : "ghost"}
            size="sm"
            aria-expanded={isOpen}
            aria-controls={isOpen ? repliesId : undefined}
            className="h-8 text-xs text-primary-text tabular-nums shadow-none sm:h-7"
            onClick={() => setIsOpen(!isOpen)}
          >
            <CornerDownRight className="size-3.5" />
            {lastReply
              ? `${formatCount(replies.length, "reply", "replies")} · Last reply ${formatTimeAgo(lastReply.createdAt, now)}`
              : "Reply"}
            <span className="sr-only"> to {author.name}</span>
          </Button>
        </div>
        {react.isError ? (
          <p role="alert" className="text-sm text-destructive">
            Could not save your reaction. Try again.
          </p>
        ) : null}

        {isOpen ? (
          <div id={repliesId} className="mt-2 flex flex-col gap-3 border-l pl-3">
            {lastReply ? (
              <MessageReplies
                replies={replies}
                now={now}
                channels={channels}
                onOpenChannel={onOpenChannel}
              />
            ) : null}
            <div ref={replyBox} className="scroll-my-4">
              {replyForm}
            </div>
          </div>
        ) : null}
      </div>
    </li>
  );
}
