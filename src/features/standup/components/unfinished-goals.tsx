"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { StandupGoal } from "@/features/standup/types/standup-types";

/**
 * Yesterday's unfinished goals, offered before today's standup is posted (US-D1). "Add" brings
 * one over into the goal rows. Renders nothing when there is nothing to offer.
 *
 * @packageDocumentation
 */

type UnfinishedGoalsProps = {
  goals: StandupGoal[];
  /** True while posting, or when today's list is full. */
  disabled: boolean;
  onAdd: (goal: StandupGoal) => void;
};

export function UnfinishedGoals({ goals, disabled, onAdd }: UnfinishedGoalsProps) {
  if (goals.length === 0) {
    return null;
  }
  return (
    <section
      aria-labelledby="unfinished-goals-title"
      className="flex flex-col gap-2 rounded-md border p-3"
    >
      <h3 id="unfinished-goals-title" className="text-sm font-medium">
        Unfinished from yesterday
      </h3>
      <ul className="flex flex-col gap-1">
        {goals.map((goal) => (
          <li key={goal.id} className="flex items-center justify-between gap-3">
            <span className="min-w-0 text-sm break-words text-muted-foreground">{goal.text}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              aria-label={`Add "${goal.text}" to today`}
              onClick={() => onAdd(goal)}
            >
              <Plus />
              Add
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
