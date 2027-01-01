"use client";

import { Hash, Newspaper } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, use, useState } from "react";
import { browser } from "react-dom";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChannelsTab, ChannelsTabSkeleton } from "@/features/forum/components/channels-tab";
import { ForumErrorBoundary } from "@/features/forum/components/forum-error-boundary";
import { PostsTab } from "@/features/forum/components/posts-tab";
import { useForumOverview } from "@/features/forum/hooks/use-channels";

/**
 * The Forum page (FR-FRM-1, D48): channels that look like a live chat, and a feed of posts. The
 * open tab is in the URL. A tab loads when it is first opened and then stays, so nothing typed is
 * lost by switching. Renders only in the browser (`use(browser())`) so times are the member's,
 * not the build server's; the page wraps it in `Suspense`.
 *
 * @packageDocumentation
 */

type ForumTab = "forum" | "posts";

type ForumScreenProps = {
  memberName: string;
};

export function ForumScreen({ memberName }: ForumScreenProps) {
  use(browser("The Forum page shows times in the member's timezone."));
  const tab: ForumTab = useSearchParams().get("tab") === "posts" ? "posts" : "forum";
  const [visited, setVisited] = useState<ForumTab[]>([tab]);
  const [announcement, setAnnouncement] = useState("");
  const overview = useForumOverview();

  // The URL can change without a click on a tab, for example through the sidebar link.
  if (!visited.includes(tab)) {
    setVisited([...visited, tab]);
  }

  function openTab(next: ForumTab) {
    window.history.replaceState(null, "", next === "posts" ? "/forum?tab=posts" : "/forum");
  }

  return (
    <div className="flex flex-col gap-4 px-4 md:gap-6 lg:px-6">
      <header className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Forum</h1>
        {/* Keeps its height, so the page does not jump when the season appears. */}
        <p className="min-h-5 text-sm text-muted-foreground tabular-nums">
          {overview
            ? `Season ${overview.season} · Week ${overview.week} of ${overview.totalWeeks}`
            : null}
        </p>
      </header>

      <Tabs value={tab} onValueChange={(value: ForumTab) => openTab(value)} className="gap-4">
        <div className="flex items-center justify-between gap-3">
          <TabsList aria-label="Forum views">
            <TabsTrigger value="forum" className="px-3">
              <Hash aria-hidden="true" />
              Forum
            </TabsTrigger>
            <TabsTrigger value="posts" className="px-3">
              <Newspaper aria-hidden="true" />
              Posts
            </TabsTrigger>
          </TabsList>
          <p className="text-sm text-muted-foreground tabular-nums">
            {overview ? `${overview.onlineCount} builders online` : null}
          </p>
        </div>

        {/* Not a tab stop of its own: everything in the panels can be reached already. */}
        <TabsContent value="forum" keepMounted tabIndex={-1}>
          {visited.includes("forum") ? (
            <ForumErrorBoundary title="Could not load the channels">
              <Suspense fallback={<ChannelsTabSkeleton />}>
                <ChannelsTab isVisible={tab === "forum"} onAnnounce={setAnnouncement} />
              </Suspense>
            </ForumErrorBoundary>
          ) : null}
        </TabsContent>
        <TabsContent value="posts" keepMounted tabIndex={-1}>
          {visited.includes("posts") ? (
            <PostsTab memberName={memberName} onAnnounce={setAnnouncement} />
          ) : null}
        </TabsContent>
      </Tabs>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
