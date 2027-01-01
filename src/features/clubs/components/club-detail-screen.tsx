"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense, use } from "react";
import { browser } from "react-dom";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ClubMembersCard,
  ClubMembersCardSkeleton,
} from "@/features/clubs/components/club-members-card";
import { ClubScoreCard } from "@/features/clubs/components/club-score-card";
import { ClubsErrorBoundary } from "@/features/clubs/components/clubs-error-boundary";
import {
  SeasonProgressCard,
  SeasonProgressCardSkeleton,
} from "@/features/clubs/components/season-progress-card";
import { useClub } from "@/features/clubs/hooks/use-club";
import { formatMemberCount } from "@/features/clubs/lib/clubs-content";
import { cn } from "@/lib/utils";

/**
 * The page for the member's own club (/clubs/[clubId], US-C2): rank, weekly score, season progress
 * and members. Any other club, or an unknown id, shows "Club not found". The season and the members
 * have their own skeleton and error message. Renders only in the browser (`use(browser())`), as the
 * other app screens do; the page wraps it in `Suspense`.
 *
 * @packageDocumentation
 */

const pageLayout = "flex flex-col gap-4 px-4 lg:px-6";
const sectionsLayout = "flex flex-col gap-6";
const cardsLayout = "grid gap-6 lg:grid-cols-2";

function ClubContent({ id }: { id: string }) {
  const club = useClub(id);

  return (
    <div className={sectionsLayout}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="min-w-0 text-2xl font-semibold tracking-tight break-words">{club.name}</h1>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="tabular-nums">
            Rank #{club.rank}
          </Badge>
          <Badge variant="secondary" className="tabular-nums">
            {formatMemberCount(club.memberCount, club.maxMembers)} members
          </Badge>
        </div>
      </header>

      <div className={cardsLayout}>
        <ClubScoreCard club={club} />
        <ClubsErrorBoundary title="Could not load the season">
          <Suspense fallback={<SeasonProgressCardSkeleton />}>
            <SeasonProgressCard club={club} />
          </Suspense>
        </ClubsErrorBoundary>
      </div>

      <ClubsErrorBoundary title="Could not load the members">
        <Suspense fallback={<ClubMembersCardSkeleton />}>
          <ClubMembersCard clubId={club.id} />
        </Suspense>
      </ClubsErrorBoundary>
    </div>
  );
}

function ClubNotFound() {
  return (
    <Card>
      <CardContent className="items-start">
        <h1 className="text-2xl font-semibold tracking-tight">Club not found</h1>
        <p className="text-muted-foreground">
          Check that the link is right. You can open only your own club.
        </p>
        <Link href="/clubs" className={cn(buttonVariants({ variant: "outline" }))}>
          Go to clubs
        </Link>
      </CardContent>
    </Card>
  );
}

function ClubContentSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading club" className={sectionsLayout}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-5 w-44" />
      </div>
      <div className={cardsLayout}>
        <Skeleton className="h-44" />
        <Skeleton className="h-44" />
      </div>
      <ClubMembersCardSkeleton />
    </div>
  );
}

export function ClubDetailScreen({ id }: { id: string }) {
  use(browser("The club page shows the signed-in member's own club."));

  return (
    <div className={pageLayout}>
      <Link
        href="/clubs"
        className="flex w-fit items-center gap-2 rounded-sm py-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to clubs
      </Link>
      <ClubsErrorBoundary key={id} title="Could not load this club" notFound={<ClubNotFound />}>
        <Suspense fallback={<ClubContentSkeleton />}>
          <ClubContent id={id} />
        </Suspense>
      </ClubsErrorBoundary>
    </div>
  );
}

/** Loading placeholder for the whole page. */
export function ClubDetailSkeleton() {
  return (
    <div className={pageLayout}>
      <Skeleton className="h-7 w-32" />
      <ClubContentSkeleton />
    </div>
  );
}
