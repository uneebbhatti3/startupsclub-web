"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { forumKeys } from "@/features/forum/lib/query-keys";
import { forumService } from "@/features/forum/services/forum-service";
import type { Post } from "@/features/forum/types/forum-types";

/**
 * Suspense query hook for the Posts feed, newest first.
 *
 * @packageDocumentation
 */

type Feed = {
  posts: Post[];
  /** When the feed last changed. "3h ago" is counted from here. */
  updatedAt: Date;
};

export function usePosts(): Feed {
  const { data, dataUpdatedAt } = useSuspenseQuery<Post[], ApiError>({
    queryKey: forumKeys.posts(),
    queryFn: forumService.getPosts,
  });
  return { posts: data, updatedAt: new Date(dataUpdatedAt) };
}
