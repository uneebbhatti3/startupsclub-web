"use client";

import { Suspense, use, useState } from "react";
import { browser } from "react-dom";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ClubList, ClubListSkeleton } from "@/features/clubs/components/club-list";
import { ClubsErrorBoundary } from "@/features/clubs/components/clubs-error-boundary";
import {
  LeaderboardCard,
  LeaderboardCardSkeleton,
} from "@/features/clubs/components/leaderboard-card";
import { useClubsHeader } from "@/features/clubs/hooks/use-clubs";
import { clubLimits } from "@/features/clubs/lib/clubs-content";

/**
 * The Clubs page (US-C1, US-C4): this season's clubs and the leaderboard. Each section has its own
 * skeleton and error message, and the title stays when one fails. Renders only in the browser
 * (`use(browser())`), as the other app screens do; the page wraps it in `Suspense`.
 *
 * @packageDocumentation
 */

const pageLayout = "flex flex-col gap-6 px-4 lg:px-6";

function ClubsHeaderSkeleton() {
  return (
    <div className="grid gap-1">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-5 w-full max-w-xl" />
    </div>
  );
}

function ClubsHeader() {
  const { isLoading, season, myClub } = useClubsHeader();

  if (isLoading) {
    return (
      <header>
        <h1 className="sr-only">Clubs</h1>
        <ClubsHeaderSkeleton />
      </header>
    );
  }

  return (
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="grid min-w-0 gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          {season ? `Season ${season.number} clubs` : "Clubs"}
        </h1>
        <p className="text-sm text-muted-foreground tabular-nums">
          {season ? `Week ${season.week} of ${season.weeks} · ` : null}
          Up to {clubLimits.members} members per club. One club per season; club leaders approve
          join requests.
        </p>
      </div>
      {myClub ? (
        <Badge variant="secondary" className="max-w-full">
          <span className="truncate">Your club: {myClub.name}</span>
        </Badge>
      ) : null}
    </header>
  );
}

export function ClubsScreen() {
  use(browser("The Clubs page shows the signed-in member's own club."));
  const [announcement, setAnnouncement] = useState("");

  return (
    <div className={pageLayout}>
      <ClubsHeader />

      <ClubsErrorBoundary title="Could not load the clubs">
        <Suspense fallback={<ClubListSkeleton />}>
          <ClubList onAnnounce={setAnnouncement} />
        </Suspense>
      </ClubsErrorBoundary>

      <ClubsErrorBoundary title="Could not load the leaderboard">
        <Suspense fallback={<LeaderboardCardSkeleton />}>
          <LeaderboardCard />
        </Suspense>
      </ClubsErrorBoundary>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}

/** Loading placeholder for the whole page. */
export function ClubsSkeleton() {
  return (
    <div className={pageLayout}>
      <ClubsHeaderSkeleton />
      <ClubListSkeleton />
      <LeaderboardCardSkeleton />
    </div>
  );
}
