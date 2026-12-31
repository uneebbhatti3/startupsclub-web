"use client";

import { Badge } from "@/components/ui/badge";
import { StatCard, StatCardSkeleton } from "@/features/dashboard/components/stat-card";
import { useDashboardSlice } from "@/features/dashboard/hooks/use-dashboard";
import { formatPointsChange } from "@/features/dashboard/lib/dashboard-content";

/**
 * The member's weekly score out of 100, the change from last week, and the consistency and
 * completion points, all shown exactly as the data gives them. `WeeklyScoreCardSkeleton` is its
 * loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

export function WeeklyScoreCard() {
  const weekly = useDashboardSlice((dashboard) => dashboard.weeklyScore);

  if (!weekly) {
    return <StatCard label="Weekly score" value="No score yet" />;
  }

  return (
    <StatCard
      label="Weekly score"
      accessory={
        <Badge variant="secondary" className="tabular-nums">
          {formatPointsChange(weekly.changeFromLastWeek)}
          <span className="sr-only"> from last week</span>
        </Badge>
      }
      value={`${weekly.score} / 100`}
      detail={`Consistency ${weekly.consistency} · Completion ${weekly.completion}`}
    />
  );
}

export function WeeklyScoreCardSkeleton() {
  return <StatCardSkeleton label="Loading weekly score" />;
}
