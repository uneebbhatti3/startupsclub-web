"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { StatCard, StatCardSkeleton } from "@/features/dashboard/components/stat-card";
import { useDashboardSlice } from "@/features/dashboard/hooks/use-dashboard";

/**
 * Where the member's club stands this season: rank, club name, average score and size. Without a
 * club it offers "Find a club". `ClubRankCardSkeleton` is its loading placeholder for
 * `<Suspense>`.
 *
 * @packageDocumentation
 */

export function ClubRankCard() {
  const club = useDashboardSlice((dashboard) => dashboard.club);

  if (!club) {
    return (
      <StatCard
        label="Club rank"
        value="No club yet"
        action={
          <Link
            href="/clubs"
            className={cn(buttonVariants({ variant: "link" }), "h-6 self-start px-0")}
          >
            Find a club
          </Link>
        }
      />
    );
  }

  return (
    <StatCard
      label="Club rank"
      accessory={
        <Badge variant="secondary" className="max-w-full">
          <span className="truncate">{club.name}</span>
        </Badge>
      }
      value={
        <>
          #{club.rank}
          <span className="hidden sm:inline"> of {club.clubCount}</span>
        </>
      }
      detail={`Club avg ${club.averageScore} · ${club.memberCount} ${club.memberCount === 1 ? "member" : "members"}`}
    />
  );
}

export function ClubRankCardSkeleton() {
  return <StatCardSkeleton label="Loading club rank" />;
}
