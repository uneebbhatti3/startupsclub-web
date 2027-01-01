"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useCheckIns } from "@/features/clubs/hooks/use-club";
import { useSeason } from "@/features/clubs/hooks/use-clubs";
import { formatDaysLeft } from "@/features/clubs/lib/clubs-content";
import type { ClubDetail, Season } from "@/features/clubs/types/clubs-types";

/**
 * How far the season is, how many members have posted today, and who leads the club.
 * `SeasonProgressCardSkeleton` is its loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

function SeasonProgress({ season }: { season: Season }) {
  const title = `Season ${season.number} progress`;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div>
          <h2 className="text-base font-medium">{title}</h2>
          <p className="text-muted-foreground tabular-nums">
            Six-week season · {formatDaysLeft(season.daysLeft)}
          </p>
        </div>
        <p className="font-medium text-primary-text tabular-nums">
          Week {season.week} of {season.weeks} ({season.progressPercent}%)
        </p>
      </div>
      <Progress value={season.progressPercent} aria-label={title} />
    </>
  );
}

function CheckIns({ clubId }: { clubId: string }) {
  const checkIns = useCheckIns(clubId);

  if (checkIns.status === "loading") {
    return <Skeleton className="h-5 w-16" />;
  }
  return (
    <span className="font-medium text-foreground tabular-nums">
      {checkIns.status === "ready" ? checkIns.text : "not available"}
    </span>
  );
}

export function SeasonProgressCard({ club }: { club: ClubDetail }) {
  const season = useSeason();

  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardContent className="h-full gap-4">
        {season ? (
          <SeasonProgress season={season} />
        ) : (
          <div>
            <h2 className="text-base font-medium">Season progress</h2>
            <p className="text-muted-foreground">The next season has not started yet.</p>
          </div>
        )}
        <div className="mt-auto flex flex-wrap justify-between gap-x-4 gap-y-1 border-t pt-4 text-muted-foreground">
          <div className="flex items-center gap-1">
            Today&apos;s check-ins: <CheckIns clubId={club.id} />
          </div>
          <p className="min-w-0 break-words">
            Leader: <span className="font-medium text-foreground">{club.leader.name}</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function SeasonProgressCardSkeleton() {
  return (
    <Card
      aria-busy="true"
      aria-label="Loading season progress"
      className="[--card-spacing:--spacing(5)]"
    >
      <CardContent className="gap-4">
        <Skeleton className="h-11 w-2/3" />
        <Skeleton className="h-1.5 w-full" />
        <Skeleton className="mt-4 h-5 w-full" />
      </CardContent>
    </Card>
  );
}
