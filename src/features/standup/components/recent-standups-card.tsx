"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRecentStandups } from "@/features/standup/hooks/use-recent-standups";
import { useTodayStandup } from "@/features/standup/hooks/use-today-standup";
import {
  daysBefore,
  formatDay,
  formatProgress,
  recentDayCount,
  toDateKey,
} from "@/features/standup/lib/standup-content";
import type { Standup } from "@/features/standup/types/standup-types";

/**
 * "Last 7 days": one row per day, newest first, starting with today, and how many were posted.
 * Today's row reads the same query as the form, so it follows posts and ticks at once.
 * `RecentStandupsCardSkeleton` is its loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

const headerLayout = "mx-(--card-spacing) rounded-none border-b px-0";
const rowLayout = "flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0";

type StandupDayRowProps = {
  date: Date;
  isToday: boolean;
  standup: Standup | null;
};

function StandupDayRow({ date, isToday, standup }: StandupDayRowProps) {
  let summary = isToday ? "No standup yet" : "No standup submitted";
  let badge = isToday ? (
    <Badge variant="outline">Not posted</Badge>
  ) : (
    <Badge variant="destructive">Missed</Badge>
  );
  if (standup) {
    summary = formatProgress(standup);
    badge = <Badge variant="secondary">Posted</Badge>;
  }

  return (
    <li className={rowLayout}>
      <div className="min-w-0 tabular-nums">
        <p className="text-sm font-medium">
          <time dateTime={toDateKey(date)}>{formatDay(date)}</time>
        </p>
        <p className="text-sm text-muted-foreground">{summary}</p>
      </div>
      {badge}
    </li>
  );
}

export function RecentStandupsCard({ today }: { today: Date }) {
  const { standup: todayStandup } = useTodayStandup();
  const earlier = useRecentStandups(today);

  const days = Array.from({ length: recentDayCount }, (_, offset) => {
    const date = daysBefore(today, offset);
    const key = toDateKey(date);
    const isToday = offset === 0;
    const standup = isToday ? todayStandup : earlier.find((entry) => entry.date === key);
    return { key, date, isToday, standup: standup ?? null };
  });
  const postedCount = days.filter((day) => day.standup !== null).length;

  return (
    <Card>
      <CardHeader className={headerLayout}>
        <CardTitle>
          <h2>Last {recentDayCount} days</h2>
        </CardTitle>
        <CardAction className="row-span-1 self-center text-sm font-medium text-primary-text tabular-nums">
          {postedCount} / {recentDayCount} posted
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {days.map(({ key, ...day }) => (
            <StandupDayRow key={key} {...day} />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export function RecentStandupsCardSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading the last 7 days">
      <CardHeader className={headerLayout}>
        <Skeleton className="h-6 w-28" />
        <CardAction>
          <Skeleton className="h-5 w-20" />
        </CardAction>
      </CardHeader>
      <CardContent>
        <div className="divide-y">
          {Array.from({ length: recentDayCount }, (_, index) => (
            <div key={index} className={rowLayout}>
              <div className="flex flex-col gap-1">
                <Skeleton className="h-4.5 w-20" />
                <Skeleton className="h-4.5 w-28" />
              </div>
              <Skeleton className="h-5 w-14" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
