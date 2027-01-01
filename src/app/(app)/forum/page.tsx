import type { Metadata } from "next";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { demoUser } from "@/features/auth/lib/auth-config";
import { ForumScreen } from "@/features/forum/components/forum-screen";

/**
 * Forum page (/forum): channels to talk in, and posts at /forum?tab=posts. It passes the
 * member's name from `auth` to `forum`, since a feature may not import another. The screen renders
 * in the browser only, so the prerendered page holds the placeholder.
 *
 * @packageDocumentation
 */

export const metadata: Metadata = {
  title: "Forum",
  description: "Talk with other builders in channels, and share what you shipped.",
};

export default function ForumPage() {
  return (
    <Suspense
      fallback={
        <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-6 px-4 lg:px-6">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-112" />
        </div>
      }
    >
      <ForumScreen memberName={demoUser.name} />
    </Suspense>
  );
}
