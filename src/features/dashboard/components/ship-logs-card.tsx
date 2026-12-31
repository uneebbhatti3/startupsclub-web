"use client";

import { Ship } from "lucide-react";
import Link from "next/link";

import { StatCard, StatCardSkeleton } from "@/features/dashboard/components/stat-card";
import { useDashboardSlice } from "@/features/dashboard/hooks/use-dashboard";

/**
 * How many ship logs the member has confirmed, with a link to the ones waiting for confirmation
 * when there are any. `ShipLogsCardSkeleton` is its loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

export function ShipLogsCard() {
  const shipLogs = useDashboardSlice((dashboard) => dashboard.shipLogs);

  return (
    <StatCard
      label="Ship logs"
      accessory={<Ship aria-hidden="true" className="size-4 text-muted-foreground" />}
      value={
        <>
          {shipLogs.confirmed}
          <span className="hidden sm:inline"> confirmed</span>
        </>
      }
      detail={
        shipLogs.waiting > 0 ? (
          <Link
            href="/ship-logs"
            className="rounded-sm text-primary-text underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {shipLogs.waiting} waiting for confirmation
          </Link>
        ) : undefined
      }
    />
  );
}

export function ShipLogsCardSkeleton() {
  return <StatCardSkeleton label="Loading ship logs" />;
}
