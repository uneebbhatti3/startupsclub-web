"use client";

import { ExternalLink, Pencil, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { GitHubMark } from "@/components/shared/github-mark";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { ShipLogEditForm } from "@/features/ship-logs/components/ship-log-edit-form";
import { formatTimestamp } from "@/features/ship-logs/lib/ship-logs-content";
import type { ShipLogDetail } from "@/features/ship-logs/types/ship-logs-types";
import { cn } from "@/lib/utils";

/**
 * The top card of a ship log's page: repository, date, title, description and who can see it.
 * "Edit summary" replaces the title and description with a form.
 *
 * @packageDocumentation
 */

type ShipLogSummaryCardProps = {
  shipLog: ShipLogDetail;
  isEditing: boolean;
  onEditingChange: (isEditing: boolean) => void;
  /** Tells screen readers that the changes are saved. */
  onSaved: () => void;
};

export function ShipLogSummaryCard({
  shipLog,
  isEditing,
  onEditingChange,
  onSaved,
}: ShipLogSummaryCardProps) {
  const { summary, description, club } = shipLog;
  const [hasEdited, setHasEdited] = useState(false);

  return (
    <Card className="max-sm:[--card-spacing:--spacing(4)]">
      <CardContent>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="max-w-full font-mono">
            <span className="truncate">{shipLog.repositoryFullName}</span>
          </Badge>
          <time
            dateTime={shipLog.confirmedAt}
            className="text-xs text-muted-foreground tabular-nums max-sm:order-last max-sm:w-full"
          >
            {formatTimestamp(shipLog.confirmedAt)}
          </time>
          <Badge variant="secondary" className="sm:ml-auto">
            Confirmed · GitHub
          </Badge>
        </div>

        {isEditing ? (
          <>
            {/* The page keeps its h1 while the visible title is a field. */}
            <h1 className="sr-only">{summary}</h1>
            <ShipLogEditForm
              shipLog={shipLog}
              onSaved={() => {
                onSaved();
                onEditingChange(false);
              }}
              onCancel={() => onEditingChange(false)}
            />
          </>
        ) : (
          <div className="flex flex-col gap-4 pt-1 md:flex-row md:items-start md:justify-between">
            <div className="grid max-w-170 min-w-0 gap-2">
              <h1 className="text-2xl font-semibold tracking-tight break-words">{summary}</h1>
              {description ? (
                <p className="break-words whitespace-pre-line text-muted-foreground">
                  {description}
                </p>
              ) : null}
            </div>
            <div className="flex shrink-0 gap-2 max-sm:flex-col">
              <a
                href={shipLog.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                <GitHubMark aria-hidden="true" />
                View on GitHub
                <span className="sr-only">(opens in a new tab)</span>
                <ExternalLink aria-hidden="true" />
              </a>
              {/* Mounts again when editing ends, which is when it takes the focus back. */}
              <Button
                variant="outline"
                autoFocus={hasEdited}
                onClick={() => {
                  setHasEdited(true);
                  onEditingChange(true);
                }}
              >
                <Pencil aria-hidden="true" />
                Edit summary
              </Button>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="mx-(--card-spacing) flex-wrap justify-between gap-x-6 gap-y-2 rounded-none border-t px-0 [.border-t]:pt-4">
        <p className="flex gap-2 text-muted-foreground">
          <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary-text" />
          Suggested from GitHub commit metadata. No source code is stored by StartupsClub.
        </p>
        {club ? (
          <p className="text-xs font-medium text-muted-foreground tabular-nums">
            Visible to {club.name} ({club.memberCount}{" "}
            {club.memberCount === 1 ? "member" : "members"})
          </p>
        ) : null}
      </CardFooter>
    </Card>
  );
}
