"use client";

import { useState } from "react";

import { MemberAvatar } from "@/features/forum/components/member-avatar";
import { emptyDraft, MessageForm } from "@/features/forum/components/message-form";
import type { Draft } from "@/features/forum/components/message-form";
import { useAddComment } from "@/features/forum/hooks/use-post-mutations";
import { formatTimeAgo, MAX_REPLY_LENGTH } from "@/features/forum/lib/forum-content";
import type { PostComment } from "@/features/forum/types/forum-types";

/**
 * The comments under a post, oldest first, with a box to add one.
 *
 * @packageDocumentation
 */

type PostCommentsProps = {
  postId: string;
  comments: PostComment[];
  now: Date;
  /** Tells screen readers what happened. */
  onAnnounce: (message: string) => void;
};

export function PostComments({ postId, comments, now, onAnnounce }: PostCommentsProps) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const addComment = useAddComment();

  async function send() {
    const text = draft.text.trim();
    setDraft({ ...draft, status: "sending" });
    try {
      await addComment.mutateAsync({ postId, text });
      setDraft(emptyDraft);
      onAnnounce(`Comment added: ${text}`);
    } catch {
      setDraft({ ...draft, status: "failed" });
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {comments.length > 0 ? (
        <ul aria-label="Comments" className="flex flex-col gap-3">
          {comments.map(({ id, author, text, createdAt }) => (
            <li key={id} className="flex gap-2.5">
              <MemberAvatar name={author.name} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-medium">{author.name}</span>
                  <time dateTime={createdAt} className="text-xs text-muted-foreground tabular-nums">
                    {formatTimeAgo(createdAt, now)}
                  </time>
                </p>
                <p className="leading-relaxed break-words whitespace-pre-wrap text-muted-foreground">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      <MessageForm
        label="Add a comment"
        maxLength={MAX_REPLY_LENGTH}
        draft={draft}
        autoFocus
        onChange={setDraft}
        onSend={() => void send()}
      />
    </div>
  );
}
