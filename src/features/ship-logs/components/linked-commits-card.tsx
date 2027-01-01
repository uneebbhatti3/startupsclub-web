"use client";

import { ArrowUpRight, GitCommitHorizontal } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { formatCommitCount, formatCommitTime } from "@/features/ship-logs/lib/ship-logs-content";
import type { ShipLogCommit } from "@/features/ship-logs/types/ship-logs-types";

/**
 * "Linked GitHub commits": the commits that one ship log groups together. Each commit code opens
 * the commit on GitHub.
 *
 * @packageDocumentation
 */

export function LinkedCommitsCard({ commits }: { commits: ShipLogCommit[] }) {
  return (
    <Card className="gap-2 max-sm:[--card-spacing:--spacing(4)]">
      <CardHeader className="mx-(--card-spacing) gap-0 rounded-none border-b px-0 [.border-b]:pb-4">
        <h2 className="text-base font-medium">Linked GitHub commits</h2>
        <CardDescription className="tabular-nums">
          {formatCommitCount(commits.length)} grouped into this ship log
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {commits.map((commit) => (
            <li key={commit.sha} className="flex gap-3 py-3.5 last:pb-0">
              <GitCommitHorizontal
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary-text"
              />
              <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5">
                <p className="font-medium break-words max-sm:col-span-2">{commit.message}</p>
                <p className="text-muted-foreground tabular-nums sm:row-start-2">
                  {commit.author} ·{" "}
                  <time dateTime={commit.committedAt}>{formatCommitTime(commit.committedAt)}</time>
                </p>
                <a
                  href={commit.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 rounded-sm py-1 font-mono text-xs text-primary-text underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 sm:col-start-2 sm:row-span-2 sm:row-start-1"
                >
                  <span className="sr-only">Commit </span>
                  {commit.sha.slice(0, 7)}
                  <span className="sr-only"> on GitHub (opens in a new tab)</span>
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
