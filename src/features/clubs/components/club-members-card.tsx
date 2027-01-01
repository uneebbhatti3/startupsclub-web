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
import { useClubMembers } from "@/features/clubs/hooks/use-club";
import type { ClubMember } from "@/features/clubs/types/clubs-types";

/**
 * "Members" (US-C2): everyone in the club with their project, whether they have posted today,
 * streak and score, highest score first. On small screens the table scrolls inside its card.
 * `ClubMembersCardSkeleton` is its loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

const title = "Members";

function MemberRow({ member }: { member: ClubMember }) {
  return (
    <TableRow>
      <TableCell className="px-4 py-3 font-medium">
        <span className="flex items-center gap-2">
          {member.name}
          {member.isLeader ? <Badge variant="outline">Leader</Badge> : null}
          {member.isMe ? <Badge variant="secondary">You</Badge> : null}
        </span>
      </TableCell>
      <TableCell className="px-4 py-3 text-muted-foreground">
        {member.project ?? "No project yet"}
      </TableCell>
      <TableCell className="px-4 py-3">
        <Badge variant={member.hasPostedToday ? "secondary" : "outline"}>
          {member.hasPostedToday ? "Posted" : "Not posted"}
        </Badge>
      </TableCell>
      <TableCell className="px-4 py-3 text-right tabular-nums">{member.streakDays}d</TableCell>
      <TableCell className="px-4 py-3 text-right font-medium tabular-nums">
        {member.score}
      </TableCell>
    </TableRow>
  );
}

export function ClubMembersCard({ clubId }: { clubId: string }) {
  const members = useClubMembers(clubId);

  return (
    <section aria-labelledby="members-title" className="flex flex-col gap-3">
      <h2 id="members-title" className="text-base font-medium">
        {title}
      </h2>
      <Card className="py-0">
        <Table aria-labelledby="members-title">
          <TableHeader>
            <TableRow>
              <TableHead className="px-4">Member</TableHead>
              <TableHead className="px-4">Project</TableHead>
              <TableHead className="px-4">Today</TableHead>
              <TableHead className="px-4 text-right">Streak</TableHead>
              <TableHead className="px-4 text-right">Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((member) => (
              <MemberRow key={member.id} member={member} />
            ))}
          </TableBody>
        </Table>
      </Card>
    </section>
  );
}

export function ClubMembersCardSkeleton() {
  return (
    <section aria-busy="true" aria-label="Loading members" className="flex flex-col gap-3">
      <h2 className="text-base font-medium">{title}</h2>
      <Card>
        <CardContent className="gap-5">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((row) => (
            <Skeleton key={row} className="h-5 w-full" />
          ))}
        </CardContent>
      </Card>
    </section>
  );
}
