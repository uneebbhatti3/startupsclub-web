import type { Metadata } from "next";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { demoUser } from "@/features/auth/lib/auth-config";
import { DashboardScreen } from "@/features/dashboard/components/dashboard-screen";

/**
 * Dashboard page (/dashboard): where a member lands to see today at a glance. It passes the
 * member's name from `auth` to `dashboard`, since a feature may not import another. The screen
 * renders in the browser only, so the prerendered page holds the placeholder.
 *
 * @packageDocumentation
 */

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your streak, weekly score, club rank, ship logs, today's standup and activity.",
};

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-6 px-4 lg:px-6">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-28" />
          <Skeleton className="h-80" />
        </div>
      }
    >
      <DashboardScreen memberName={demoUser.name} />
    </Suspense>
  );
}
