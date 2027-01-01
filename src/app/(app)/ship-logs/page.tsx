import type { Metadata } from "next";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { ShipLogsScreen } from "@/features/ship-logs/components/ship-logs-screen";

/**
 * Ship logs page (/ship-logs): where a member confirms GitHub suggestions and sees what they have
 * shipped. The screen renders in the browser only, so the prerendered page holds the placeholder.
 *
 * @packageDocumentation
 */

export const metadata: Metadata = {
  title: "Ship logs",
  description: "Confirm what you shipped from your GitHub commits.",
};

export default function ShipLogsPage() {
  return (
    <Suspense
      fallback={
        <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-6 px-4 lg:px-6">
          <Skeleton className="h-8 w-48" />
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
          </div>
          <Skeleton className="h-96" />
        </div>
      }
    >
      <ShipLogsScreen />
    </Suspense>
  );
}
