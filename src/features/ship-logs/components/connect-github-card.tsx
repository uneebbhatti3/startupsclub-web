"use client";

import { GitHubMark } from "@/components/shared/github-mark";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useConnectGithub } from "@/features/ship-logs/hooks/use-github-connection";

/**
 * Asks the member to connect GitHub. Shown on the Ship logs page only when GitHub is not
 * connected. `GithubCheckSkeleton` holds the place while the connection is being checked; it does
 * not look like this card, so a connected member never sees the card flash.
 *
 * @packageDocumentation
 */

type ConnectGithubCardProps = {
  /** Runs just before the card is replaced by the page. */
  onConnected: (login: string | null) => void;
};

export function ConnectGithubCard({ onConnected }: ConnectGithubCardProps) {
  const connect = useConnectGithub(({ login }) => onConnected(login));

  return (
    <Card className="mx-auto w-full max-w-120 [--card-spacing:--spacing(8)]">
      <CardContent className="items-center gap-2 text-center">
        <div className="mb-2 flex size-12 items-center justify-center rounded-lg border bg-muted">
          <GitHubMark aria-hidden="true" className="size-5" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-balance">
          Connect GitHub to start your ship log
        </h2>
        <p className="text-pretty text-muted-foreground">
          We suggest entries from your commits, and you choose which ones to keep. No source code is
          stored.
        </p>
        <Button
          size="lg"
          className="mt-3 aria-disabled:pointer-events-none aria-disabled:opacity-50"
          disabled={connect.isPending}
          focusableWhenDisabled
          onClick={() => connect.mutate()}
        >
          <GitHubMark aria-hidden="true" />
          {connect.isPending ? "Connecting…" : "Connect GitHub"}
        </Button>
        {connect.isError ? (
          <p role="alert" className="mt-1 text-destructive">
            Could not connect GitHub. Try again.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function GithubCheckSkeleton() {
  return (
    <div aria-busy="true" aria-label="Checking GitHub" className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-44" />
        <Skeleton className="h-44" />
      </div>
      <Skeleton className="h-96" />
    </div>
  );
}
