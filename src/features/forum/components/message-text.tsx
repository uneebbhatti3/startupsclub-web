import { parseMessage } from "@/features/forum/lib/forum-content";
import type { Channel } from "@/features/forum/types/forum-types";

/**
 * The text of a message or a reply. It is always plain text: only `code` in backticks and the
 * names of existing #channels look different.
 *
 * @packageDocumentation
 */

type MessageTextProps = {
  text: string;
  channels: Channel[];
  onOpenChannel: (channelId: string) => void;
};

export function MessageText({ text, channels, onOpenChannel }: MessageTextProps) {
  const parts = parseMessage(
    text,
    channels.map(({ name }) => name),
  );

  return (
    <p className="leading-relaxed break-words whitespace-pre-wrap text-muted-foreground">
      {parts.map(({ kind, value }, index) => {
        if (kind === "code") {
          return (
            <code
              key={index}
              className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground"
            >
              {value}
            </code>
          );
        }
        const channel = kind === "channel" && channels.find(({ name }) => name === value);
        return channel ? (
          <button
            key={index}
            type="button"
            className="rounded-sm text-primary-text outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            onClick={() => onOpenChannel(channel.id)}
          >
            #{value}
          </button>
        ) : (
          value
        );
      })}
    </p>
  );
}
