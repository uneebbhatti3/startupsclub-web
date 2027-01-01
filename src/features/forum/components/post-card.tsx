"use client";

import { MessageCircle, ThumbsUp } from "lucide-react";
import { useId, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";
import { MemberAvatar } from "@/features/forum/components/member-avatar";
import { PostComments } from "@/features/forum/components/post-comments";
import { ShipLogAttachment } from "@/features/forum/components/ship-log-attachment";
import { useLikePost } from "@/features/forum/hooks/use-post-mutations";
import { formatCount, formatTimeAgo } from "@/features/forum/lib/forum-content";
import type { Post } from "@/features/forum/types/forum-types";

/**
 * One post in the feed, with its like and its comments when opened.
 *
 * @packageDocumentation
 */

type PostCardProps = {
  post: Post;
  now: Date;
  /** Tells screen readers what happened. */
  onAnnounce: (message: string) => void;
};

export function PostCard({ post, now, onAnnounce }: PostCardProps) {
  const { id, author, text, createdAt, shipLog, likeCount, isLiked, comments } = post;
  const like = useLikePost(id);
  /** The comments stay once opened, only hidden, so a half-typed comment is not lost. */
  const [hasOpened, setHasOpened] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const commentsId = useId();
  const details = [author.role, author.club?.name].filter(Boolean).join(" · ");

  return (
    <Card role="article" aria-label={`Post by ${author.name}`} className="gap-4">
      <CardContent className="gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <MemberAvatar name={author.name} size="lg" />
            <div className="min-w-0">
              <p className="font-medium break-words">{author.name}</p>
              <p className="text-muted-foreground tabular-nums">
                {details} · <time dateTime={createdAt}>{formatTimeAgo(createdAt, now)}</time>
              </p>
            </div>
          </div>
          {post.isCrossPosted ? <Badge variant="secondary">Cross-posted to LinkedIn</Badge> : null}
        </header>
        <p className="leading-relaxed break-words whitespace-pre-wrap">{text}</p>
        {shipLog ? <ShipLogAttachment shipLog={shipLog} hasNeutralIcon /> : null}
      </CardContent>

      <CardFooter className="mx-(--card-spacing) flex-wrap justify-between gap-2 rounded-none border-t px-0 [.border-t]:pt-3">
        <div className="-ml-2.5 flex items-center gap-1">
          <Toggle
            size="sm"
            pressed={isLiked}
            aria-label={`Like, ${formatCount(likeCount, "like", "likes")}`}
            className="text-muted-foreground tabular-nums aria-pressed:bg-accent aria-pressed:text-primary-text"
            onPressedChange={(pressed) => like.mutate({ postId: id, isLiked: pressed })}
          >
            <ThumbsUp aria-hidden="true" />
            {likeCount}
          </Toggle>
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={isOpen}
            aria-controls={hasOpened ? commentsId : undefined}
            className="text-muted-foreground tabular-nums"
            onClick={() => {
              setHasOpened(true);
              setIsOpen(!isOpen);
            }}
          >
            <MessageCircle />
            {formatCount(comments.length, "comment", "comments")}
          </Button>
        </div>
        {post.hasWatermark ? (
          <p className="text-xs text-muted-foreground">Via StartupsClub</p>
        ) : null}
        {like.isError ? (
          <p role="alert" className="w-full text-sm text-destructive">
            Could not save your like. Try again.
          </p>
        ) : null}
      </CardFooter>

      {hasOpened ? (
        <div id={commentsId} hidden={!isOpen} className="px-(--card-spacing)">
          <PostComments postId={id} comments={comments} now={now} onAnnounce={onAnnounce} />
        </div>
      ) : null}
    </Card>
  );
}
