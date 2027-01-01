import type { Metadata } from "next";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { StandupScreen } from "@/features/standup/components/standup-screen";

/**
 * Standups page (/standup): where a member posts and edits today's standup and sees the last 7
 * days. The screen renders in the browser only, so the prerendered page holds the placeholder.
 *
 * @packageDocumentation
 */

export const metadata: Metadata = {
  title: "Standups",
  description: "Post today's standup, tick off your goals and see your last 7 days.",
};

export default function StandupPage() {
  return (
    <Suspense
      fallback={
        <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-6 px-4 lg:px-6">
          <Skeleton className="h-8 w-48" />
          <div className="grid gap-6 lg:grid-cols-5">
            <Skeleton className="h-96 lg:col-span-3" />
            <Skeleton className="h-96 lg:col-span-2" />
          </div>
        </div>
      }
    >
      <StandupScreen />
    </Suspense>
  );
}
