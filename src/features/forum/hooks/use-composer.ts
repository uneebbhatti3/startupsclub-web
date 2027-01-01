"use client";

import { useQuery } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { forumKeys } from "@/features/forum/lib/query-keys";
import { forumService } from "@/features/forum/services/forum-service";
import type { ComposerInfo } from "@/features/forum/types/forum-types";

/**
 * Query hook for the ship logs the member can attach and their AI post count. Never suspends:
 * writing must not wait for it.
 *
 * @packageDocumentation
 */

export function useComposer(): UseQueryResult<ComposerInfo, ApiError> {
  return useQuery<ComposerInfo, ApiError>({
    queryKey: forumKeys.composer(),
    queryFn: forumService.getComposerInfo,
  });
}
