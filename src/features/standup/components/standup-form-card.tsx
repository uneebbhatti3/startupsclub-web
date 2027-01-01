"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StandupForm } from "@/features/standup/components/standup-form";
import { useTodayStandup } from "@/features/standup/hooks/use-today-standup";
import { formatTime } from "@/features/standup/lib/standup-content";

/**
 * "Today's standup": the card around the form, with a "Posted" badge once the standup is posted.
 * `StandupFormCardSkeleton` is its loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

const headerLayout = "mx-(--card-spacing) rounded-none border-b px-0";

export function StandupFormCard({ today }: { today: Date }) {
  const { standup, club } = useTodayStandup();

  return (
    <Card>
      <CardHeader className={headerLayout}>
        <CardTitle>
          <h2>Today&apos;s standup</h2>
        </CardTitle>
        <CardDescription>One standup per day. Editable until 11:59 PM, your time.</CardDescription>
        {standup ? (
          <CardAction>
            <Badge variant="secondary" className="tabular-nums">
              Posted · {formatTime(standup.postedAt)}
            </Badge>
          </CardAction>
        ) : null}
      </CardHeader>
      <StandupForm standup={standup} club={club} today={today} />
    </Card>
  );
}

export function StandupFormCardSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading today's standup">
      <CardHeader className={headerLayout}>
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-4 w-64 max-w-full" />
      </CardHeader>
      <CardContent className="gap-4">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-23" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-9" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-9" />
      </CardContent>
      <CardFooter className="mx-(--card-spacing) justify-between gap-3 rounded-none border-t px-0">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-9 w-28" />
      </CardFooter>
    </Card>
  );
}
