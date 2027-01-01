"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useDashboardHeader } from "@/features/dashboard/hooks/use-dashboard";
import { formatGreeting } from "@/features/dashboard/lib/dashboard-content";

/**
 * Dashboard page header: a greeting by local time, the season week, and "Post today's standup"
 * while today's standup is not posted. The greeting does not wait for the data, so it is there
 * while the cards load and when loading fails.
 *
 * @packageDocumentation
 */

type DashboardHeaderProps = {
  memberName: string;
};

export function DashboardHeader({ memberName }: DashboardHeaderProps) {
  const header = useDashboardHeader();
  const season = header.data?.season;

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight wrap-break-word">
          {formatGreeting(memberName)}
        </h1>
        {header.isPending ? <Skeleton className="h-5 w-48" /> : null}
        {header.data ? (
          <p className="text-sm text-muted-foreground tabular-nums">
            {season ? `Season ${season.number} · Week ${season.week} of ${season.weeks}` : null}
            <span className="hidden sm:inline">
              {season ? " · " : null}Standup editable until 11:59 PM, your time
            </span>
          </p>
        ) : null}
      </div>
      {header.data && !header.data.hasPostedToday ? (
        <Link href="/standup" className={cn(buttonVariants(), "h-11 w-full sm:h-9 sm:w-auto")}>
          <Plus />
          Post today&apos;s standup
        </Link>
      ) : null}
    </header>
  );
}
