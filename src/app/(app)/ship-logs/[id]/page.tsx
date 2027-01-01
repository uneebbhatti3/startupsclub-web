import type { Metadata } from "next";
import { Suspense } from "react";

import {
  ShipLogDetailScreen,
  ShipLogDetailSkeleton,
} from "@/features/ship-logs/components/ship-log-detail-screen";

/**
 * One ship log (/ship-logs/[id]). The screen renders in the browser only, so the server sends the
 * placeholder.
 *
 * @packageDocumentation
 */

export const metadata: Metadata = {
  title: "Ship log",
  description: "What you shipped, with its GitHub commits.",
};

/**
 * The sidebar and header read the URL, which is unknown at build time for a dynamic route, so this
 * page cannot have a prerendered shell. It is rendered on request instead. Remove this once the
 * shell wraps those parts in `Suspense`.
 */
export const instant = false;

export default function ShipLogPage({ params }: PageProps<"/ship-logs/[id]">) {
  return (
    <Suspense fallback={<ShipLogDetailSkeleton />}>
      {params.then(({ id }) => (
        <ShipLogDetailScreen id={id} />
      ))}
    </Suspense>
  );
}
