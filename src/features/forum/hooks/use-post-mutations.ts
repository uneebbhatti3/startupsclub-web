"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { withLike } from "@/features/forum/lib/forum-content";
import { updateCachedList } from "@/features/forum/lib/update-cached-list";
import { forumKeys } from "@/features/forum/lib/query-keys";
import { forumService } from "@/features/forum/services/forum-service";
import type {
  AddCommentInput,
  LikePostInput,
  Post,
  PostComment,
  PublishPostInput,
} from "@/features/forum/types/forum-types";

/**
 * Mutation hooks for posts. Posts and comments appear only after they are saved. Likes change at
 * once and go back if saving fails.
 *
 * @packageDocumentation
 */

function updatePosts(queryClient: QueryClient, update: (posts: Post[]) => Post[]) {
  return updateCachedList(queryClient, forumKeys.posts(), update);
}

/** Resolves to `null` when the post went only to LinkedIn; the feed then stays as it is. */
export function usePublishPost() {
  const queryClient = useQueryClient();
  return useMutation<Post | null, ApiError, PublishPostInput>({
    mutationFn: forumService.publishPost,
    onSuccess: async (post) => {
      if (post) {
        await updatePosts(queryClient, (posts) => [post, ...posts]);
      }
    },
  });
}

/** One per post. Quick clicks are saved one after the other, so the last one wins. */
export function useLikePost(postId: string) {
  const queryClient = useQueryClient();

  function setLike(isLiked: boolean) {
    return updatePosts(queryClient, (posts) =>
      posts.map((post) => (post.id === postId ? withLike(post, isLiked) : post)),
    );
  }

  return useMutation<void, ApiError, LikePostInput>({
    scope: { id: `forum-like-${postId}` },
    mutationFn: forumService.likePost,
    onMutate: ({ isLiked }) => setLike(isLiked),
    onError: (_error, { isLiked }) => setLike(!isLiked),
  });
}

export function useAddComment() {
  const queryClient = useQueryClient();
  return useMutation<PostComment, ApiError, AddCommentInput>({
    mutationFn: forumService.addComment,
    onSuccess: (comment, { postId }) =>
      updatePosts(queryClient, (posts) =>
        posts.map((post) =>
          post.id === postId ? { ...post, comments: [...post.comments, comment] } : post,
        ),
      ),
  });
}
