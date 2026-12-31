"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useDashboardSlice } from "@/features/dashboard/hooks/use-dashboard";
import { useToggleStandupItem } from "@/features/dashboard/hooks/use-toggle-standup-item";
import { formatDoneCount } from "@/features/dashboard/lib/dashboard-content";
import type { TodayStandup } from "@/features/dashboard/types/dashboard-types";

/**
 * Today's standup on the dashboard. After posting: the goals with checkboxes to tick them done,
 * the count, and a link to edit. Before posting: a link to post. Writing and editing happen on
 * `/standup`. `TodayStandupCardSkeleton` is its loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

type TodayStandupCardProps = {
  className?: string;
};

function StandupGoals({ standup }: { standup: TodayStandup }) {
  const toggle = useToggleStandupItem();

  return (
    <CardContent>
      <ul className="flex flex-col gap-2">
        {standup.items.map((item) => {
          const id = `standup-item-${item.id}`;
          return (
            <li key={item.id} className="flex items-center gap-3 rounded-md border pl-3">
              <Checkbox
                id={id}
                checked={item.done}
                onCheckedChange={(checked) =>
                  toggle.mutate({ standupId: standup.id, itemId: item.id, done: checked })
                }
              />
              {/* The label fills the row, so the whole row is the click and touch target. */}
              <label
                htmlFor={id}
                className={cn(
                  "min-w-0 flex-1 cursor-pointer py-3 pr-3 text-sm wrap-break-word lg:py-2",
                  item.done && "text-muted-foreground line-through",
                )}
              >
                {item.text}
              </label>
            </li>
          );
        })}
      </ul>
      {toggle.isError ? (
        <p role="alert" className="text-sm text-destructive">
          Could not save that change. Try again.
        </p>
      ) : null}
    </CardContent>
  );
}

export function TodayStandupCard({ className }: TodayStandupCardProps) {
  const standup = useDashboardSlice((dashboard) => dashboard.today);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>
          <h2>Today&apos;s standup</h2>
        </CardTitle>
        {standup ? (
          <CardAction>
            <Badge variant="secondary">Posted</Badge>
          </CardAction>
        ) : null}
      </CardHeader>

      {standup ? (
        <>
          <StandupGoals standup={standup} />
          <CardFooter className="mt-auto justify-between gap-3 border-t">
            <p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
              {formatDoneCount(standup.items)} completed
            </p>
            <Link href="/standup" className={cn(buttonVariants({ variant: "link" }), "h-6 px-0")}>
              Edit standup
            </Link>
          </CardFooter>
        </>
      ) : (
        <CardContent className="items-start gap-4">
          <p className="text-sm text-muted-foreground">
            You have not posted today&apos;s standup yet.
          </p>
          <Link href="/standup" className={buttonVariants()}>
            <Plus />
            Post today&apos;s standup
          </Link>
        </CardContent>
      )}
    </Card>
  );
}

export function TodayStandupCardSkeleton({ className }: TodayStandupCardProps) {
  return (
    <Card className={className} aria-busy="true" aria-label="Loading today's standup">
      <CardHeader>
        <Skeleton className="h-5 w-36" />
        <CardAction>
          <Skeleton className="h-5 w-16" />
        </CardAction>
      </CardHeader>
      <CardContent className="gap-2">
        {[0, 1, 2, 3, 4].map((row) => (
          <Skeleton key={row} className="h-11 w-full lg:h-9" />
        ))}
      </CardContent>
      <CardFooter className="mt-auto justify-between border-t">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-20" />
      </CardFooter>
    </Card>
  );
}
