"use client";

import Link from "next/link";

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
import { useShipLogs } from "@/features/ship-logs/hooks/use-ship-logs";
import { formatDay } from "@/features/ship-logs/lib/ship-logs-content";
import type { ShipLog } from "@/features/ship-logs/types/ship-logs-types";

/**
 * "Confirmed ship logs": a table of everything the member has recorded, newest first. Each
 * summary links to the ship log's own page. On small screens the table scrolls inside its card. `ConfirmedLogsCardSkeleton` is its loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

const title = "Confirmed ship logs";

function ShipLogRow({ shipLog, today }: { shipLog: ShipLog; today: Date }) {
  return (
    <TableRow>
      <TableCell className="min-w-56 px-4 py-3 font-medium break-words whitespace-normal">
        <Link
          href={`/ship-logs/${shipLog.id}`}
          className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {shipLog.summary}
        </Link>
      </TableCell>
      <TableCell className="px-4 py-3 font-mono text-xs text-muted-foreground">
        {shipLog.repository}
      </TableCell>
      <TableCell className="px-4 py-3">
        <Badge variant="secondary">GitHub</Badge>
      </TableCell>
      <TableCell className="px-4 py-3 text-muted-foreground tabular-nums">
        <time dateTime={shipLog.date}>{formatDay(shipLog.date, today)}</time>
      </TableCell>
    </TableRow>
  );
}

export function ConfirmedLogsCard({ today }: { today: Date }) {
  const shipLogs = useShipLogs();

  return (
    <section aria-labelledby="confirmed-title" className="flex flex-col gap-3">
      <h2 id="confirmed-title" className="text-base font-medium">
        {title}
      </h2>
      {shipLogs.length === 0 ? (
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Suggestions you confirm will show up here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="py-0">
          <Table aria-labelledby="confirmed-title">
            <TableHeader>
              <TableRow>
                <TableHead className="px-4">Summary</TableHead>
                <TableHead className="px-4">Repository</TableHead>
                <TableHead className="px-4">Source</TableHead>
                <TableHead className="px-4">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shipLogs.map((shipLog) => (
                <ShipLogRow key={shipLog.id} shipLog={shipLog} today={today} />
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </section>
  );
}

export function ConfirmedLogsCardSkeleton() {
  return (
    <section aria-busy="true" aria-label="Loading ship logs" className="flex flex-col gap-3">
      <h2 className="text-base font-medium">{title}</h2>
      <Card>
        <CardContent className="gap-5">
          {[0, 1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-5 w-full" />
          ))}
        </CardContent>
      </Card>
    </section>
  );
}
