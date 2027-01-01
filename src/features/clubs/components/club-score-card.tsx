"use client";

import { Card, CardContent } from "@/components/ui/card";
import { scorePartLabels } from "@/features/clubs/lib/clubs-content";
import type { ClubDetail } from "@/features/clubs/types/clubs-types";

/**
 * "Club weekly score": the club's score this week and the five parts it is made of. All of them
 * are shown as the API sends them.
 *
 * @packageDocumentation
 */

export function ClubScoreCard({ club }: { club: ClubDetail }) {
  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardContent className="h-full gap-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-medium">Club weekly score</h2>
            <p className="text-muted-foreground tabular-nums">
              Average of {club.memberCount} {club.memberCount === 1 ? "member" : "members"} (out of
              100)
            </p>
          </div>
          <p className="text-3xl font-semibold tracking-tight tabular-nums">{club.score}</p>
        </div>
        {/* One row where there is room; wraps on narrow cards so the labels stay readable. */}
        <dl className="mt-auto grid grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))] gap-2 border-t pt-4">
          {club.scoreParts.map(({ key, points, maxPoints }) => (
            <div key={key} className="rounded-md border px-2 py-2 text-center">
              <dt className="text-xs text-muted-foreground">{scorePartLabels[key]}</dt>
              <dd className="font-medium tabular-nums">
                {points}/{maxPoints}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
