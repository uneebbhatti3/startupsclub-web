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
import { useLeaderboard } from "@/features/clubs/hooks/use-leaderboard";
import { formatMemberCount } from "@/features/clubs/lib/clubs-content";
import type { LeaderboardEntry } from "@/features/clubs/types/clubs-types";
import { cn } from "@/lib/utils";

/**
 * "Club leaderboard" (US-C4): the top clubs by rank. The member's own club is highlighted and
 * marked "Your club", and comes last with its real rank when it is not among them. On small screens
 * the table scrolls inside its card. `LeaderboardCardSkeleton` is its loading placeholder for
 * `<Suspense>`.
 *
 * @packageDocumentation
 */

function SectionHeader() {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 id="leaderboard-title" className="text-base font-medium">
        Club leaderboard
      </h2>
      <p className="text-xs text-muted-foreground">
        Club score = member average (inactive members count as 0)
      </p>
    </div>
  );
}

function LeaderboardRow({ entry, isMine }: { entry: LeaderboardEntry; isMine: boolean }) {
  return (
    <TableRow className={cn(isMine && "bg-accent hover:bg-accent")}>
      <TableCell
        className={cn(
          "px-4 py-3 tabular-nums",
          isMine ? "font-medium text-primary-text" : "text-muted-foreground",
        )}
      >
        #{entry.rank}
      </TableCell>
      <TableCell className="px-4 py-3 font-medium">
        {isMine ? (
          <span className="flex items-center gap-2">
            <Link
              href={`/clubs/${entry.clubId}`}
              className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {entry.name}
            </Link>
            <Badge variant="outline">Your club</Badge>
          </span>
        ) : (
          entry.name
        )}
      </TableCell>
      <TableCell className="px-4 py-3 text-muted-foreground tabular-nums">
        {formatMemberCount(entry.memberCount, entry.maxMembers)}
      </TableCell>
      <TableCell className="px-4 py-3 text-right font-medium tabular-nums">{entry.score}</TableCell>
    </TableRow>
  );
}

export function LeaderboardCard() {
  const { top, myClub } = useLeaderboard();
  const isInTop = top.some(({ clubId }) => clubId === myClub?.clubId);
  const entries = myClub && !isInTop ? [...top, myClub] : top;

  return (
    <section aria-labelledby="leaderboard-title" className="flex flex-col gap-3">
      <SectionHeader />
      {entries.length === 0 ? (
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground">No club has a score yet.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="py-0">
          <Table aria-labelledby="leaderboard-title">
            <TableHeader>
              <TableRow>
                <TableHead className="px-4">Rank</TableHead>
                <TableHead className="px-4">Club</TableHead>
                <TableHead className="px-4">Members</TableHead>
                <TableHead className="px-4 text-right">Weekly score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <LeaderboardRow
                  key={entry.clubId}
                  entry={entry}
                  isMine={entry.clubId === myClub?.clubId}
                />
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </section>
  );
}

export function LeaderboardCardSkeleton() {
  return (
    <section aria-busy="true" aria-label="Loading leaderboard" className="flex flex-col gap-3">
      <SectionHeader />
      <Card>
        <CardContent className="gap-5">
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <Skeleton key={row} className="h-5 w-full" />
          ))}
        </CardContent>
      </Card>
    </section>
  );
}
