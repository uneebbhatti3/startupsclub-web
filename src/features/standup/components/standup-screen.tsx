"use client";

import { Suspense, use, useState } from "react";
import { browser } from "react-dom";

import {
  RecentStandupsCard,
  RecentStandupsCardSkeleton,
} from "@/features/standup/components/recent-standups-card";
import { StandupErrorBoundary } from "@/features/standup/components/standup-error-boundary";
import {
  StandupFormCard,
  StandupFormCardSkeleton,
} from "@/features/standup/components/standup-form-card";
import { formatToday } from "@/features/standup/lib/standup-content";

/**
 * The Standups page (US-D1, US-D2): a page header with today's date, today's standup, and the
 * last 7 days. Each card has its own skeleton and error message. Renders only in the browser
 * (`use(browser())`) so the date is the member's, not the build server's; the page wraps it in
 * `Suspense` with a fallback.
 *
 * @packageDocumentation
 */

export function StandupScreen() {
  use(browser("The Standups page shows dates in the member's timezone."));
  // One value for the whole page, so both cards always agree on which day is today.
  const [today] = useState(() => new Date());

  return (
    <div className="flex flex-col gap-6 px-4 lg:px-6">
      <header className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Standups</h1>
        <p className="text-sm text-muted-foreground">{formatToday(today)}</p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-3">
          <StandupErrorBoundary title="Could not load today's standup">
            <Suspense fallback={<StandupFormCardSkeleton />}>
              <StandupFormCard today={today} />
            </Suspense>
          </StandupErrorBoundary>
        </div>
        <div className="min-w-0 lg:col-span-2">
          <StandupErrorBoundary title="Could not load the last 7 days">
            <Suspense fallback={<RecentStandupsCardSkeleton />}>
              <RecentStandupsCard today={today} />
            </Suspense>
          </StandupErrorBoundary>
        </div>
      </div>
    </div>
  );
}
