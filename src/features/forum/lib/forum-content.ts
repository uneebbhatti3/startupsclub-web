import type { Message, Post, ReactionKind } from "@/features/forum/types/forum-types";

/**
 * Limits, time and text helpers for the Forum page. Days and times are the member's local ones.
 *
 * @packageDocumentation
 */

/** TO CONFIRM with the backend. */
export const MAX_MESSAGE_LENGTH = 1_000;
/** Replies and comments. TO CONFIRM with the backend. */
export const MAX_REPLY_LENGTH = 1_000;
/** TO CONFIRM with the backend. */
export const MAX_POST_LENGTH = 3_000;

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function formatShortDate(date: Date, now: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  }).format(date);
}

/** For example "Today at 10:12 AM", in the member's locale and timezone. */
export function formatMessageTime(timestamp: string, now: Date): string {
  const date = new Date(timestamp);
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const time = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
  let day = formatShortDate(date, now);
  if (date.toDateString() === now.toDateString()) {
    day = "Today";
  } else if (date.toDateString() === yesterday.toDateString()) {
    day = "Yesterday";
  }
  return `${day} at ${time}`;
}

/** For example "4m ago" or "3h ago"; the date after a week. */
export function formatTimeAgo(timestamp: string, now: Date): string {
  const date = new Date(timestamp);
  const age = now.getTime() - date.getTime();
  if (age < MINUTE) {
    return "just now";
  }
  if (age < HOUR) {
    return `${Math.floor(age / MINUTE)}m ago`;
  }
  if (age < DAY) {
    return `${Math.floor(age / HOUR)}h ago`;
  }
  return age < 7 * DAY ? `${Math.floor(age / DAY)}d ago` : formatShortDate(date, now);
}

/** For example "1 reply" or "3 replies". */
export function formatCount(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** Up to two initials: "Ayesha Khan" becomes "AK". */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

export type MessagePart = {
  kind: "text" | "code" | "channel";
  /** Without the backticks or the "#". */
  value: string;
};

/**
 * Splits a message into plain text, `code` in backticks and #channel names. A "#" that does not
 * name an existing channel stays plain text.
 */
export function parseMessage(text: string, channelNames: readonly string[]): MessagePart[] {
  const parts: MessagePart[] = [];
  let end = 0;
  const addText = (value: string) => {
    if (value !== "") {
      parts.push({ kind: "text", value });
    }
  };
  for (const match of text.matchAll(/`([^`\n]+)`|(?<![\w/#])#([a-z0-9]+(?:-[a-z0-9]+)*)/g)) {
    const [whole, code, channel] = match;
    if (code === undefined && !channelNames.includes(channel)) {
      continue;
    }
    addText(text.slice(end, match.index));
    parts.push(
      code === undefined ? { kind: "channel", value: channel } : { kind: "code", value: code },
    );
    end = match.index + whole.length;
  }
  addText(text.slice(end));
  return parts;
}

/** The message with the member's reaction added or removed. Unchanged if it already is. */
export function withReaction(message: Message, kind: ReactionKind, isMine: boolean): Message {
  return {
    ...message,
    reactions: message.reactions.map((reaction) =>
      reaction.kind === kind && reaction.isMine !== isMine
        ? { ...reaction, isMine, count: reaction.count + (isMine ? 1 : -1) }
        : reaction,
    ),
  };
}

/** The post with the member's like added or removed. Unchanged if it already is. */
export function withLike(post: Post, isLiked: boolean): Post {
  return post.isLiked === isLiked
    ? post
    : { ...post, isLiked, likeCount: post.likeCount + (isLiked ? 1 : -1) };
}
