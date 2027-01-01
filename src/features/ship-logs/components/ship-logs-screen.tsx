"use client";

import { Suspense, use, useRef, useState } from "react";
import { browser } from "react-dom";

import {
  ConfirmedLogsCard,
  ConfirmedLogsCardSkeleton,
} from "@/features/ship-logs/components/confirmed-logs-card";
import {
  ConnectGithubCard,
  GithubCheckSkeleton,
} from "@/features/ship-logs/components/connect-github-card";
import { GithubStatus } from "@/features/ship-logs/components/github-status";
import { ShipLogsErrorBoundary } from "@/features/ship-logs/components/ship-logs-error-boundary";
import {
  SuggestionsSection,
  SuggestionsSectionSkeleton,
} from "@/features/ship-logs/components/suggestions-section";
import { useGithubConnection } from "@/features/ship-logs/hooks/use-github-connection";

/**
 * The Ship logs page (US-D5, FR-SHP-1): GitHub suggestions to confirm, and everything the member
 * has confirmed. Ship logs come only from GitHub; none can be added by hand. Until GitHub is
 * connected the page shows only the connect card, and the two sections are not loaded. Each
 * section has its own skeleton and error message. Renders only in the browser (`use(browser())`)
 * so dates are the member's, not the build server's; the page wraps it in `Suspense`.
 *
 * @packageDocumentation
 */

type ShipLogsContentProps = {
  onConnected: (login: string | null) => void;
  onAnnounce: (message: string) => void;
};

function ShipLogsContent({ onConnected, onAnnounce }: ShipLogsContentProps) {
  const { login } = useGithubConnection();
  // One value for the whole page, so both sections agree on which day is today.
  const [today] = useState(() => new Date());

  if (login === null) {
    return <ConnectGithubCard onConnected={onConnected} />;
  }

  return (
    <>
      <ShipLogsErrorBoundary title="Could not load your suggestions">
        <Suspense fallback={<SuggestionsSectionSkeleton />}>
          <SuggestionsSection today={today} onAnnounce={onAnnounce} />
        </Suspense>
      </ShipLogsErrorBoundary>

      <ShipLogsErrorBoundary title="Could not load your ship logs">
        <Suspense fallback={<ConfirmedLogsCardSkeleton />}>
          <ConfirmedLogsCard today={today} />
        </Suspense>
      </ShipLogsErrorBoundary>
    </>
  );
}

export function ShipLogsScreen() {
  use(browser("The Ship logs page shows dates in the member's timezone."));
  const [announcement, setAnnouncement] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  function onConnected(login: string | null) {
    heading.current?.focus();
    setAnnouncement(`GitHub connected as @${login}`);
  }

  return (
    <div className="flex flex-col gap-6 px-4 lg:px-6">
      <header className="grid gap-1">
        <h1
          ref={heading}
          tabIndex={-1}
          className="w-fit rounded-sm text-2xl font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Ship logs
        </h1>
        <GithubStatus />
      </header>

      <ShipLogsErrorBoundary title="Could not check your GitHub connection">
        <Suspense fallback={<GithubCheckSkeleton />}>
          <ShipLogsContent onConnected={onConnected} onAnnounce={setAnnouncement} />
        </Suspense>
      </ShipLogsErrorBoundary>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
