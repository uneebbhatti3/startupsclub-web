import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shared layout of the four dashboard stat cards: a label with an optional icon or badge, the main
 * value, and a line of detail. On small screens only the label and the value show.
 * `StatCardSkeleton` is the matching loading placeholder.
 *
 * @packageDocumentation
 */

type StatCardProps = {
  label: ReactNode;
  value: ReactNode;
  /** Icon or badge beside the label; hidden on small screens. */
  accessory?: ReactNode;
  /** Line under the value; hidden on small screens. */
  detail?: ReactNode;
  /** An action that must stay reachable on every screen size. */
  action?: ReactNode;
};

export function StatCard({ label, value, accessory, detail, action }: StatCardProps) {
  return (
    <Card size="sm" className="h-full">
      <CardContent className="gap-1.5">
        <div className="flex min-h-5 flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p className="text-sm text-muted-foreground">{label}</p>
          {accessory ? <div className="hidden max-w-full sm:flex">{accessory}</div> : null}
        </div>
        <p className="text-xl font-semibold tracking-tight tabular-nums xl:text-2xl">{value}</p>
        {detail ? (
          <div className="hidden text-xs text-muted-foreground tabular-nums sm:block">{detail}</div>
        ) : null}
        {action}
      </CardContent>
    </Card>
  );
}

export function StatCardSkeleton({ label }: { label: string }) {
  return (
    <Card size="sm" className="h-full" aria-busy="true" aria-label={label}>
      <CardContent className="gap-1.5">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-7 w-24 xl:h-8" />
        <Skeleton className="hidden h-4 w-28 sm:block" />
      </CardContent>
    </Card>
  );
}
