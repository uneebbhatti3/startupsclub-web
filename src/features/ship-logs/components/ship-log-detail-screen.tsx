"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense, use, useState } from "react";
import { browser } from "react-dom";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LinkedCommitsCard } from "@/features/ship-logs/components/linked-commits-card";
import { ShipLogSideCards } from "@/features/ship-logs/components/ship-log-side-cards";
import { ShipLogSummaryCard } from "@/features/ship-logs/components/ship-log-summary-card";
import { ShipLogsErrorBoundary } from "@/features/ship-logs/components/ship-logs-error-boundary";
import { useShipLog } from "@/features/ship-logs/hooks/use-ship-log";
import { cn } from "@/lib/utils";

/**
 * The page for one ship log (/ship-logs/[id]): its summary, commits, score, standup and a link to
 * share it. Opens directly by URL, without checking the GitHub connection. Renders only in the
 * browser (`use(browser())`) so times are the member's; the page wraps it in `Suspense`.
 *
 * @packageDocumentation
 */

const pageLayout = "flex flex-col gap-4 px-4 lg:gap-6 lg:px-6";
const columnsLayout = "grid items-start gap-4 lg:grid-cols-3 lg:gap-6";

function ShipLogContent({ id }: { id: string }) {
  const shipLog = useShipLog(id);
  const [isEditing, setIsEditing] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  return (
    <>
      <ShipLogSummaryCard
        shipLog={shipLog}
        isEditing={isEditing}
        onEditingChange={(editing) => {
          setIsEditing(editing);
          if (editing) {
            setAnnouncement("");
          }
        }}
        onSaved={() => setAnnouncement("Changes saved")}
      />
      <div className={columnsLayout}>
        <div className="min-w-0 lg:col-span-2">
          <LinkedCommitsCard commits={shipLog.commits} />
        </div>
        <ShipLogSideCards shipLog={shipLog} isEditing={isEditing} />
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  );
}

function ShipLogNotFound() {
  return (
    <Card>
      <CardContent className="items-start">
        <h1 className="text-2xl font-semibold tracking-tight">Ship log not found</h1>
        <p className="text-muted-foreground">Check that the link is right.</p>
        <Link href="/ship-logs" className={cn(buttonVariants({ variant: "outline" }))}>
          Go to ship logs
        </Link>
      </CardContent>
    </Card>
  );
}

function ShipLogContentSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading ship log" className="flex flex-col gap-4 lg:gap-6">
      <Skeleton className="h-58" />
      <div className={columnsLayout}>
        <Skeleton className="h-80 lg:col-span-2" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-32" />
          <Skeleton className="h-40" />
        </div>
      </div>
    </div>
  );
}

export function ShipLogDetailScreen({ id }: { id: string }) {
  use(browser("The ship log page shows times in the member's timezone."));

  return (
    <div className={pageLayout}>
      <Link
        href="/ship-logs"
        className="flex w-fit items-center gap-2 rounded-sm py-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to ship logs
      </Link>
      <ShipLogsErrorBoundary
        key={id}
        title="Could not load this ship log"
        notFound={<ShipLogNotFound />}
      >
        <Suspense fallback={<ShipLogContentSkeleton />}>
          <ShipLogContent id={id} />
        </Suspense>
      </ShipLogsErrorBoundary>
    </div>
  );
}

/** Loading placeholder for the whole page. */
export function ShipLogDetailSkeleton() {
  return (
    <div className={pageLayout}>
      <Skeleton className="h-7 w-36" />
      <ShipLogContentSkeleton />
    </div>
  );
}
