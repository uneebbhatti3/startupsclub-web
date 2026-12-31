"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { UnfinishedGoals } from "@/features/standup/components/unfinished-goals";
import { newGoalRow, standupLimits } from "@/features/standup/lib/standup-content";
import type { GoalRow, Standup, StandupGoal } from "@/features/standup/types/standup-types";
import { cn } from "@/lib/utils";

/**
 * The goals of today's standup: one input per goal, with add and remove. Before posting it offers
 * yesterday's unfinished goals; after posting each saved goal has a checkbox. Goals not saved yet
 * show a disabled checkbox.
 *
 * @packageDocumentation
 */

type StandupGoalRowsProps = {
  rows: GoalRow[];
  /** The posted standup, or `null` before posting. */
  standup: Standup | null;
  unfinished: StandupGoal[];
  pending: boolean;
  /** Whether to show that at least one goal is required. */
  showRequired: boolean;
  onChange: (rows: GoalRow[]) => void;
  onToggle: (goalId: string, done: boolean) => void;
};

const errorId = "standup-goals-error";

export function goalInputId(row: GoalRow): string {
  return `standup-goal-${row.key}`;
}

export function StandupGoalRows({
  rows,
  standup,
  unfinished,
  pending,
  showRequired,
  onChange,
  onToggle,
}: StandupGoalRowsProps) {
  const [addedKey, setAddedKey] = useState<string | null>(null);
  const blankRow = rows.find((row) => row.id === null && row.text.trim() === "");
  const isFull = rows.length >= standupLimits.goals;
  const offered = standup
    ? []
    : unfinished.filter((goal) => !rows.some((row) => row.fromGoalId === goal.id));

  function addRow() {
    const row = newGoalRow();
    setAddedKey(row.key);
    onChange([...rows, row]);
  }

  /** Fills the first blank row if there is one, so bringing a goal over leaves no gap. */
  function bringOver(goal: StandupGoal) {
    const row = newGoalRow({ text: goal.text, fromGoalId: goal.id });
    setAddedKey(row.key);
    onChange(blankRow ? rows.map((entry) => (entry === blankRow ? row : entry)) : [...rows, row]);
  }

  function removeRow(index: number) {
    // Keep the keyboard position: the remove button that has focus is about to disappear.
    const neighbour = rows[index + 1] ?? rows[index - 1];
    if (neighbour) {
      document.getElementById(goalInputId(neighbour))?.focus();
    }
    onChange(rows.filter((_row, position) => position !== index));
  }

  return (
    <FieldSet className="gap-3">
      <FieldLegend variant="label">What will you ship today?</FieldLegend>
      <UnfinishedGoals
        goals={offered}
        disabled={pending || (isFull && !blankRow)}
        onAdd={bringOver}
      />
      <ol className="flex flex-col gap-2">
        {rows.map((row, index) => {
          const goalId = row.id;
          const done = standup?.goals.some((goal) => goal.id === goalId && goal.done) ?? false;
          return (
            <li key={row.key} className="flex items-center gap-2">
              {standup ? (
                <Checkbox
                  aria-label={
                    goalId ? `Goal ${index + 1} done` : `Goal ${index + 1} done (save it first)`
                  }
                  className="mr-1"
                  checked={done}
                  disabled={goalId === null || pending}
                  onCheckedChange={(checked) => {
                    if (goalId) {
                      onToggle(goalId, checked);
                    }
                  }}
                />
              ) : null}
              <Input
                id={goalInputId(row)}
                aria-label={`Goal ${index + 1}`}
                className={cn(done && "text-muted-foreground line-through")}
                value={row.text}
                maxLength={standupLimits.goalText}
                placeholder={index === 0 ? "Ship the pricing page" : "Another goal"}
                autoFocus={row.key === addedKey}
                readOnly={pending}
                aria-invalid={showRequired}
                aria-describedby={showRequired ? errorId : undefined}
                onChange={(event) =>
                  onChange(
                    rows.map((entry) =>
                      entry.key === row.key ? { ...entry, text: event.target.value } : entry,
                    ),
                  )
                }
              />
              {rows.length > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={pending}
                  aria-label={`Remove goal ${index + 1}`}
                  onClick={() => removeRow(index)}
                >
                  <X />
                </Button>
              ) : null}
            </li>
          );
        })}
      </ol>
      {showRequired ? <FieldError id={errorId}>Add at least one goal.</FieldError> : null}
      {isFull ? null : (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="self-start"
          disabled={pending}
          onClick={addRow}
        >
          <Plus />
          Add goal
        </Button>
      )}
    </FieldSet>
  );
}
