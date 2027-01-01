"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ClubCard } from "@/features/clubs/components/club-card";
import { useClubs, useSeason } from "@/features/clubs/hooks/use-clubs";
import { getJoinNotice } from "@/features/clubs/lib/clubs-content";

/**
 * The season's clubs as cards, the member's own first. When they cannot ask to join, one sentence
 * above the cards says why and when they can. `ClubListSkeleton` is its loading placeholder for
 * `<Suspense>`.
 *
 * @packageDocumentation
 */

const gridLayout = "grid gap-4 md:grid-cols-3";

export function ClubList({ onAnnounce }: { onAnnounce: (message: string) => void }) {
  const season = useSeason();
  const clubs = useClubs();

  if (clubs.length === 0) {
    return (
      <Card>
        <CardContent>
          <p className="text-sm text-muted-foreground">There are no clubs to show yet.</p>
        </CardContent>
      </Card>
    );
  }

  const myClub = clubs.find(({ membership }) => membership === "member");
  const ordered = myClub ? [myClub, ...clubs.filter((club) => club !== myClub)] : clubs;
  const notice = getJoinNotice(season, myClub !== undefined);

  return (
    <div className="flex flex-col gap-4">
      {notice ? <p className="text-sm text-muted-foreground">{notice}</p> : null}
      <ul aria-label="Clubs" className={gridLayout}>
        {ordered.map((club) => (
          <li key={club.id} className="min-w-0">
            <ClubCard club={club} canJoin={notice === null} onAnnounce={onAnnounce} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ClubListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading clubs" className="flex flex-col gap-4">
      <Skeleton className="h-5 w-full max-w-lg" />
      <div className={gridLayout}>
        {[0, 1, 2, 3, 4, 5].map((card) => (
          <Card key={card} className="[--card-spacing:--spacing(5)]">
            <CardContent className="gap-3">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-9 w-full" />
              <Skeleton className="mt-4 h-8 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
