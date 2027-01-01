"use client";

import Link from "next/link";
import { useRef } from "react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { useRequestToJoin } from "@/features/clubs/hooks/use-request-to-join";
import { formatMemberCount, getClubAction } from "@/features/clubs/lib/clubs-content";
import type { ClubAction } from "@/features/clubs/lib/clubs-content";
import type { Club } from "@/features/clubs/types/clubs-types";
import { cn } from "@/lib/utils";

/**
 * One club: what it is about, its size and leader, and one action. The member's own club has a
 * blue border and opens its page; the others can be asked to join (US-C1).
 *
 * @packageDocumentation
 */

const buttonLabels: Record<Exclude<ClubAction, "view">, string> = {
  request: "Request to join",
  requested: "Requested",
  full: "Full",
};

type JoinButtonProps = {
  club: Club;
  action: Exclude<ClubAction, "view">;
  canJoin: boolean;
  isPending: boolean;
  onRequest: () => void;
};

function JoinButton({ club, action, canJoin, isPending, onRequest }: JoinButtonProps) {
  const label = isPending ? "Sending…" : buttonLabels[action];

  return (
    <Button
      size="sm"
      variant={action === "request" ? "default" : "outline"}
      disabled={isPending || action !== "request" || !canJoin}
      // Keeps the focus on the button while a request is sent and after it succeeds.
      focusableWhenDisabled={canJoin && action !== "full"}
      className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
      aria-label={`${label}: ${club.name}`}
      onClick={onRequest}
    >
      {label}
    </Button>
  );
}

type ClubCardProps = {
  club: Club;
  /** Joining is open and the member has no club. */
  canJoin: boolean;
  /** Tells screen readers what happened. */
  onAnnounce: (message: string) => void;
};

export function ClubCard({ club, canJoin, onAnnounce }: ClubCardProps) {
  const request = useRequestToJoin();
  /** Blocks a second click before React has rendered the pending state. */
  const isSending = useRef(false);
  const action = getClubAction(club);

  function onRequest() {
    if (isSending.current) {
      return;
    }
    isSending.current = true;
    onAnnounce("");
    request.mutate(club.id, {
      onSuccess: () => onAnnounce(`Request sent to ${club.name}`),
      onSettled: () => {
        isSending.current = false;
      },
    });
  }

  return (
    <Card
      className={cn(
        "h-full [--card-spacing:--spacing(5)]",
        action === "view" && "ring-primary dark:ring-primary",
      )}
    >
      <CardContent className="gap-2">
        <div className="flex items-start justify-between gap-3">
          <h2 className="min-w-0 text-base font-medium break-words">{club.name}</h2>
          <Badge variant="secondary" className="mt-0.5 tabular-nums">
            {formatMemberCount(club.memberCount, club.maxMembers)}
            {/* A normal space at the start of this hidden text would be dropped. */}
            <span className="sr-only">{"\u00a0members"}</span>
          </Badge>
        </div>
        <p className="text-muted-foreground">{club.description}</p>
        {request.isError ? (
          <p role="alert" className="text-destructive">
            Could not send your request. Try again.
          </p>
        ) : null}
      </CardContent>
      <CardFooter className="mx-(--card-spacing) mt-auto flex-wrap justify-between gap-2 rounded-none border-t px-0 [.border-t]:pt-3">
        <p className="min-w-0 text-xs break-words text-muted-foreground">
          Leader: {club.leader.name}
        </p>
        {action === "view" ? (
          <Link
            href={`/clubs/${club.id}`}
            aria-label={`View club: ${club.name}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            View club
          </Link>
        ) : (
          <JoinButton
            club={club}
            action={action}
            canJoin={canJoin}
            isPending={request.isPending}
            onRequest={onRequest}
          />
        )}
      </CardFooter>
    </Card>
  );
}
