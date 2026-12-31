"use client";

import { Flame } from "lucide-react";

import { StatCard, StatCardSkeleton } from "@/features/dashboard/components/stat-card";
import { useDashboardSlice } from "@/features/dashboard/hooks/use-dashboard";
import { formatDays } from "@/features/dashboard/lib/dashboard-content";

/**
 * The member's current standup streak and the longest one this season. `StreakCardSkeleton` is its
 * loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

export function StreakCard() {
  const streak = useDashboardSlice((dashboard) => dashboard.streak);

  return (
    <StatCard
      label={
        <>
          <span className="sm:hidden">Streak</span>
          <span className="hidden sm:inline">Current streak</span>
        </>
      }
      accessory={<Flame aria-hidden="true" className="size-4 text-primary-text" />}
      value={formatDays(streak.current)}
      detail={`Longest this season: ${streak.longestThisSeason}`}
    />
  );
}

export function StreakCardSkeleton() {
  return <StatCardSkeleton label="Loading streak" />;
}
