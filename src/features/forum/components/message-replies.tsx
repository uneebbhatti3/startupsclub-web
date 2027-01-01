import { MemberAvatar } from "@/features/forum/components/member-avatar";
import { MessageText } from "@/features/forum/components/message-text";
import { formatTimeAgo } from "@/features/forum/lib/forum-content";
import type { Channel, Reply } from "@/features/forum/types/forum-types";

/**
 * The opened replies under a message, oldest first.
 *
 * @packageDocumentation
 */

type MessageRepliesProps = {
  replies: Reply[];
  now: Date;
  channels: Channel[];
  onOpenChannel: (channelId: string) => void;
};

export function MessageReplies({ replies, now, channels, onOpenChannel }: MessageRepliesProps) {
  return (
    <ul aria-label="Replies" className="flex flex-col gap-3">
      {replies.map(({ id, author, text, createdAt }) => (
        <li key={id} className="flex gap-2">
          <MemberAvatar name={author.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-medium">{author.name}</span>
              <time dateTime={createdAt} className="text-xs text-muted-foreground tabular-nums">
                {formatTimeAgo(createdAt, now)}
              </time>
            </p>
            <MessageText text={text} channels={channels} onOpenChannel={onOpenChannel} />
          </div>
        </li>
      ))}
    </ul>
  );
}
