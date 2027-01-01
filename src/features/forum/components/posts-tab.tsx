"use client";

import { Suspense } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ForumErrorBoundary } from "@/features/forum/components/forum-error-boundary";
import { PostCard } from "@/features/forum/components/post-card";
import { PostComposer } from "@/features/forum/components/post-composer";
import { usePosts } from "@/features/forum/hooks/use-posts";

/**
 * The Posts tab: the composer, and the feed under it, newest first. The feed has its own skeleton
 * and error message, so a member can write while it loads or fails.
 *
 * @packageDocumentation
 */

type PostsTabProps = {
  memberName: string;
  /** Tells screen readers what happened. */
  onAnnounce: (message: string) => void;
};

function Feed({ onAnnounce }: Pick<PostsTabProps, "onAnnounce">) {
  const { posts, updatedAt } = usePosts();

  if (posts.length === 0) {
    return <p className="text-muted-foreground">No posts yet. Be the first to share something.</p>;
  }
  return (
    <ul aria-label="Posts" className="flex flex-col gap-6">
      {posts.map((post) => (
        <li key={post.id}>
          <PostCard post={post} now={updatedAt} onAnnounce={onAnnounce} />
        </li>
      ))}
    </ul>
  );
}

export function PostsTab({ memberName, onAnnounce }: PostsTabProps) {
  return (
    <div className="flex max-w-190 flex-col gap-6">
      <PostComposer memberName={memberName} onAnnounce={onAnnounce} />
      <ForumErrorBoundary title="Could not load the posts">
        <Suspense fallback={<FeedSkeleton />}>
          <Feed onAnnounce={onAnnounce} />
        </Suspense>
      </ForumErrorBoundary>
    </div>
  );
}

function FeedSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading posts" className="flex flex-col gap-6">
      {[0, 1].map((post) => (
        <Card key={post}>
          <CardContent className="gap-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-52" />
              </div>
            </div>
            <Skeleton className="h-12" />
            <Skeleton className="h-5 w-40" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
