"use client";

import { ArrowRight, Share2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatWeekday } from "@/features/ship-logs/lib/ship-logs-content";
import type { ShipLogDetail } from "@/features/ship-logs/types/ship-logs-types";
import { cn } from "@/lib/utils";

/**
 * The small cards beside a ship log's commits: score impact, linked standup and share progress.
 * The first two are left out when the ship log has no score or standup. Points and their text are
 * shown as the API sends them.
 *
 * @packageDocumentation
 */

type SideCardProps = {
  title: string;
  badge?: string;
  children: ReactNode;
};

function SideCard({ title, badge, children }: SideCardProps) {
  return (
    <Card className="[--card-spacing:--spacing(5)] max-sm:[--card-spacing:--spacing(4)]">
      <CardContent className="gap-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-medium">{title}</h2>
          {badge ? (
            <Badge variant="secondary" className="tabular-nums">
              {badge}
            </Badge>
          ) : null}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

type ShipLogSideCardsProps = {
  shipLog: ShipLogDetail;
  /** While editing, "Save" is the page's one solid button. */
  isEditing: boolean;
};

export function ShipLogSideCards({ shipLog, isEditing }: ShipLogSideCardsProps) {
  const { score, standup } = shipLog;

  return (
    <div className="flex flex-col gap-4">
      {score ? (
        <SideCard title="Score impact" badge={`+${score.points} pts`}>
          <p className="text-muted-foreground tabular-nums">{score.text}</p>
        </SideCard>
      ) : null}

      {standup ? (
        <SideCard title="Linked standup" badge="Posted">
          <p className="text-muted-foreground tabular-nums">
            <time dateTime={standup.date}>{formatWeekday(standup.date)}</time> · {standup.goalsDone}{" "}
            of {standup.goalsTotal} goals completed
          </p>
          <Link
            href="/standup/history"
            className={cn(
              buttonVariants({ variant: "link" }),
              "text-primary-text max-sm:border-border max-sm:text-foreground max-sm:shadow-xs sm:h-auto sm:self-start sm:p-0",
            )}
          >
            View standup
            <ArrowRight aria-hidden="true" />
          </Link>
        </SideCard>
      ) : null}

      <SideCard title="Share progress">
        <p className="text-muted-foreground">
          Attach this ship log to a post for StartupsClub and LinkedIn.
        </p>
        <Link
          href="/composer"
          className={cn(buttonVariants({ variant: isEditing ? "outline" : "default" }), "mt-1")}
        >
          <Share2 aria-hidden="true" />
          Create post from ship log
        </Link>
      </SideCard>
    </div>
  );
}
