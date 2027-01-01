"use client";

import { GitHubMark } from "@/components/shared/github-mark";
import { useGithubLogin } from "@/features/ship-logs/hooks/use-github-connection";

/**
 * The connected GitHub account, under the page title. Empty while loading and when GitHub is not
 * connected; the connect card covers that case. The line keeps its height so the page
 * does not jump when the account appears.
 *
 * @packageDocumentation
 */

export function GithubStatus() {
  const login = useGithubLogin();

  return (
    <div className="min-h-5 text-sm text-muted-foreground">
      {login ? (
        <p className="flex items-center gap-1.5">
          <GitHubMark aria-hidden="true" className="size-4 shrink-0" />
          <span className="min-w-0 break-words">
            <span className="sr-only">GitHub account </span>@{login} connected
          </span>
        </p>
      ) : null}
    </div>
  );
}
