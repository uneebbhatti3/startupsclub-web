import type { Metadata } from "next";
import { Suspense } from "react";

import {
  ClubDetailScreen,
  ClubDetailSkeleton,
} from "@/features/clubs/components/club-detail-screen";

/**
 * One club (/clubs/[clubId]). The screen renders in the browser only, so the server sends the
 * placeholder.
 *
 * @packageDocumentation
 */

export const metadata: Metadata = {
  title: "Club",
  description: "Your club's score, season progress and members.",
};

/**
 * The sidebar and header read the URL, which is unknown at build time for a dynamic route, so this
 * page cannot have a prerendered shell. It is rendered on request instead. Remove this once the
 * shell wraps those parts in `Suspense`.
 */
export const instant = false;

export default function ClubPage({ params }: PageProps<"/clubs/[clubId]">) {
  return (
    <Suspense fallback={<ClubDetailSkeleton />}>
      {params.then(({ clubId }) => (
        <ClubDetailScreen id={clubId} />
      ))}
    </Suspense>
  );
}
