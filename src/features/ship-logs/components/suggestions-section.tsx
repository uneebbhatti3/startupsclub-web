"use client";

import { useRef } from "react";
import type { ReactNode, Ref } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SuggestionCard } from "@/features/ship-logs/components/suggestion-card";
import { useSuggestions } from "@/features/ship-logs/hooks/use-suggestions";

/**
 * "Waiting for confirmation": the GitHub suggestions as cards, with how many are left. Says so when
 * nothing is waiting. `SuggestionsSectionSkeleton` is its loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

const gridLayout = "grid gap-4 md:grid-cols-2";

type SectionHeaderProps = {
  headingRef?: Ref<HTMLHeadingElement>;
  children?: ReactNode;
};

function SectionHeader({ headingRef, children }: SectionHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2
          ref={headingRef}
          tabIndex={-1}
          id="suggestions-title"
          className="w-fit rounded-sm text-base font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Waiting for confirmation
        </h2>
        <p className="text-sm text-muted-foreground">
          Suggested from your GitHub commits. No source code is stored.
        </p>
      </div>
      {children}
    </div>
  );
}

type SuggestionsSectionProps = {
  today: Date;
  /** Tells screen readers what happened. */
  onAnnounce: (message: string) => void;
};

export function SuggestionsSection({ today, onAnnounce }: SuggestionsSectionProps) {
  const suggestions = useSuggestions();
  const heading = useRef<HTMLHeadingElement>(null);
  const list = useRef<HTMLUListElement>(null);

  /**
   * Moves the focus from a card that is about to go to the next one, the previous one, or the
   * heading. Leaves it alone if the member has already moved on to something else.
   */
  function onRemove(index: number, message: string) {
    const items = list.current?.children;
    const card = items?.[index];
    const active = document.activeElement;
    if (!active || active === document.body || card?.contains(active)) {
      const neighbour = items?.[index + 1] ?? items?.[index - 1];
      const target = neighbour?.querySelector<HTMLElement>("input, button");
      (target ?? heading.current)?.focus();
    }
    onAnnounce(message);
  }

  return (
    <section aria-labelledby="suggestions-title" className="flex flex-col gap-3">
      <SectionHeader headingRef={heading}>
        {suggestions.length > 0 ? (
          <Badge variant="outline" className="tabular-nums">
            {suggestions.length} pending
          </Badge>
        ) : null}
      </SectionHeader>
      {suggestions.length === 0 ? (
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Nothing is waiting for your confirmation.
            </p>
          </CardContent>
        </Card>
      ) : (
        <ul ref={list} className={gridLayout}>
          {suggestions.map((suggestion, index) => (
            <li key={suggestion.id} className="min-w-0">
              <SuggestionCard
                suggestion={suggestion}
                today={today}
                onRemove={(message) => onRemove(index, message)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function SuggestionsSectionSkeleton() {
  return (
    <section aria-busy="true" aria-label="Loading suggestions" className="flex flex-col gap-3">
      <SectionHeader />
      <div className={gridLayout}>
        {[0, 1].map((card) => (
          <Card key={card} className="[--card-spacing:--spacing(5)]">
            <CardContent className="gap-3">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="mt-4 h-8 w-52" />
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
