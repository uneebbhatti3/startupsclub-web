import type { Metadata } from "next";
import { Suspense } from "react";

import { ClubsScreen, ClubsSkeleton } from "@/features/clubs/components/clubs-screen";

/**
 * Clubs page (/clubs): this season's clubs and the leaderboard. The screen renders in the browser
 * only, so the prerendered page holds the placeholder.
 *
 * @packageDocumentation
 */

export const metadata: Metadata = {
  title: "Clubs",
  description: "This season's clubs and how they rank.",
};

export default function ClubsPage() {
  return (
    <Suspense fallback={<ClubsSkeleton />}>
      <ClubsScreen />
    </Suspense>
  );
}
