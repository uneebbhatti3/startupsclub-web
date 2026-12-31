"use client";

import { Suspense, use } from "react";
import { browser } from "react-dom";

import { ClubRankCard, ClubRankCardSkeleton } from "@/features/dashboard/components/club-rank-card";
import { DashboardErrorBoundary } from "@/features/dashboard/components/dashboard-error-boundary";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import {
  RecentActivityCard,
  RecentActivityCardSkeleton,
} from "@/features/dashboard/components/recent-activity-card";
import {
  ScoreChartCard,
  ScoreChartCardSkeleton,
} from "@/features/dashboard/components/score-chart-card";
import { ShipLogsCard, ShipLogsCardSkeleton } from "@/features/dashboard/components/ship-logs-card";
import { StreakCard, StreakCardSkeleton } from "@/features/dashboard/components/streak-card";
import {
  TodayStandupCard,
  TodayStandupCardSkeleton,
} from "@/features/dashboard/components/today-standup-card";
import {
  WeeklyScoreCard,
  WeeklyScoreCardSkeleton,
} from "@/features/dashboard/components/weekly-score-card";

/**
 * The member dashboard (US-D4, D46): a greeting, four stat cards, the 14-day score beside today's
 * standup, and recent activity. Each card sits in its own `<Suspense>` with its own skeleton as
 * the fallback; one error boundary around them shows a message with retry if loading fails.
 * Renders only in the browser (`use(browser())`) so times are the member's, not the build
 * server's; the page wraps it in `Suspense` with a fallback.
 *
 * @packageDocumentation
 */

const chartLayout = "lg:col-span-2";

type DashboardScreenProps = {
  memberName: string;
};

export function DashboardScreen({ memberName }: DashboardScreenProps) {
  use(browser("The dashboard shows times in the member's timezone."));
  return (
    <div className="flex flex-col gap-6 px-4 lg:px-6">
      <DashboardHeader memberName={memberName} />

      <DashboardErrorBoundary>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <Suspense fallback={<StreakCardSkeleton />}>
            <StreakCard />
          </Suspense>
          <Suspense fallback={<WeeklyScoreCardSkeleton />}>
            <WeeklyScoreCard />
          </Suspense>
          <Suspense fallback={<ClubRankCardSkeleton />}>
            <ClubRankCard />
          </Suspense>
          <Suspense fallback={<ShipLogsCardSkeleton />}>
            <ShipLogsCard />
          </Suspense>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-4">
          <Suspense fallback={<ScoreChartCardSkeleton className={chartLayout} />}>
            <ScoreChartCard className={chartLayout} />
          </Suspense>
          <Suspense fallback={<TodayStandupCardSkeleton />}>
            <TodayStandupCard />
          </Suspense>
        </div>

        <section aria-labelledby="recent-activity-heading" className="grid grid-cols-1 gap-3">
          <h2 id="recent-activity-heading" className="text-base font-medium">
            Recent activity
          </h2>
          <Suspense fallback={<RecentActivityCardSkeleton />}>
            <RecentActivityCard />
          </Suspense>
        </section>
      </DashboardErrorBoundary>
    </div>
  );
}
