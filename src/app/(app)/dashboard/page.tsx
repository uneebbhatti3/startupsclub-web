import type { Metadata } from "next";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { DashboardScreen } from "@/features/dashboard/components/dashboard-screen";

/**
 * Dashboard page (/dashboard): where a member lands to see today at a glance. The screen
 * renders in the browser only, so the prerendered page holds the placeholder.
 *
 * @packageDocumentation
 */

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Today's standup, streak, weekly score, club and notifications.",
};

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-4 px-4 lg:px-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64" />
        </div>
      }
    >
      <DashboardScreen />
    </Suspense>
  );
}
