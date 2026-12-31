"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDashboardSlice } from "@/features/dashboard/hooks/use-dashboard";
import { formatActivityTime, formatDoneCount } from "@/features/dashboard/lib/dashboard-content";
import type {
  ActivityEntry,
  ActivityStatus,
  Dashboard,
} from "@/features/dashboard/types/dashboard-types";

/**
 * Table of the latest activity by the member and their club, newest first. The row for today's
 * standup counts its goals from the standup itself, so it always matches the ticks on the standup
 * card. On small screens the table scrolls inside its card. `RecentActivityCardSkeleton` is its
 * loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

const statusBadges = {
  posted: { label: "Posted", variant: "secondary" },
  pending: { label: "Pending", variant: "outline" },
  shipped: { label: "Shipped", variant: "default" },
} as const satisfies Record<ActivityStatus, { label: string; variant: string }>;

function selectActivity({ recentActivity, today }: Dashboard): ActivityEntry[] {
  return recentActivity.map((entry) =>
    today && entry.standupId === today.id
      ? { ...entry, detail: `${formatDoneCount(today.items)} goals completed` }
      : entry,
  );
}

export function RecentActivityCard() {
  const activity = useDashboardSlice(selectActivity);

  if (activity.length === 0) {
    return (
      <Card>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Standups and ship logs from you and your club will show up here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="py-0">
      <Table aria-label="Recent activity">
        <TableHeader>
          <TableRow>
            <TableHead className="px-4">Event</TableHead>
            <TableHead className="px-4">Detail</TableHead>
            <TableHead className="px-4">Status</TableHead>
            <TableHead className="px-4 text-right">Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {activity.map((entry) => {
            const status = statusBadges[entry.status];
            return (
              <TableRow key={entry.id}>
                <TableCell className="px-4 py-3 font-medium">{entry.event}</TableCell>
                <TableCell className="px-4 py-3 text-muted-foreground tabular-nums">
                  {entry.detail}
                </TableCell>
                <TableCell className="px-4 py-3">
                  <Badge variant={status.variant}>{status.label}</Badge>
                </TableCell>
                <TableCell className="px-4 py-3 text-right text-muted-foreground tabular-nums">
                  <time dateTime={entry.occurredAt}>{formatActivityTime(entry.occurredAt)}</time>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}

export function RecentActivityCardSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading recent activity">
      <CardContent className="gap-5">
        {[0, 1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-5 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}
