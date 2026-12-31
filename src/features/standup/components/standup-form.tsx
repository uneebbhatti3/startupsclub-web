"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { goalInputId, StandupGoalRows } from "@/features/standup/components/standup-goal-rows";
import { useUnfinishedGoals } from "@/features/standup/hooks/use-recent-standups";
import { usePostStandup, useSaveStandup } from "@/features/standup/hooks/use-standup-mutations";
import { useToggleStandupGoal } from "@/features/standup/hooks/use-toggle-standup-goal";
import {
  cleanDraft,
  hasChanges,
  standupLimits,
  toDraft,
} from "@/features/standup/lib/standup-content";
import type { StandupDraft, TodayStandup } from "@/features/standup/types/standup-types";
import useFormHandler from "@/hooks/use-form-handler";

/**
 * The form inside "Today's standup": it posts the standup, then edits it. The draft holds only
 * text. Ticks save at once and live in the Query cache, so ticking never loses unsaved typing.
 *
 * @packageDocumentation
 */

type StandupFormProps = TodayStandup & {
  today: Date;
};

export function StandupForm({ standup, club, today }: StandupFormProps) {
  const [initialDraft] = useState(() => toDraft(standup));
  const { formData: draft, setFormData, onChange } = useFormHandler<StandupDraft>(initialDraft);
  const [isMissingGoal, setIsMissingGoal] = useState(false);
  /** Blocks a second submit before React has rendered the pending state. */
  const isSubmitting = useRef(false);
  const unfinished = useUnfinishedGoals(today);
  const post = usePostStandup();
  const save = useSaveStandup();
  const toggle = useToggleStandupGoal();

  const pending = post.isPending || save.isPending;
  const isUnchanged = standup !== null && !hasChanges(draft, standup);
  const showRequired = isMissingGoal && cleanDraft(draft).goals.length === 0;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting.current || isUnchanged) {
      return;
    }
    const { goals, ...text } = cleanDraft(draft);
    if (goals.length === 0) {
      setIsMissingGoal(true);
      const firstRow = draft.goals[0];
      if (firstRow) {
        document.getElementById(goalInputId(firstRow))?.focus();
      }
      return;
    }
    setIsMissingGoal(false);
    isSubmitting.current = true;
    const onSettled = () => {
      isSubmitting.current = false;
    };
    if (standup) {
      const isDone = (id: string | null) =>
        standup.goals.some((goal) => goal.id === id && goal.done);
      save.mutate(
        {
          ...text,
          standupId: standup.id,
          goals: goals.map((goal) => ({ ...goal, done: isDone(goal.id) })),
        },
        { onSuccess: (saved) => setFormData(toDraft(saved)), onSettled },
      );
    } else {
      post.mutate(
        { ...text, goals: goals.map((goal) => goal.text) },
        { onSuccess: (posted) => setFormData(toDraft(posted)), onSettled },
      );
    }
  }

  let buttonLabel = standup ? "Save standup" : "Post standup";
  if (pending) {
    buttonLabel = standup ? "Saving…" : "Posting…";
  }
  let status = "";
  if (isUnchanged && !pending) {
    if (save.isSuccess) {
      status = "Standup saved.";
    } else if (post.isSuccess) {
      status = "Standup posted.";
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-(--card-spacing)">
      <CardContent>
        <FieldGroup className="gap-4">
          <Field className="gap-1.5">
            <FieldLabel htmlFor="standup-finished">What did you finish yesterday?</FieldLabel>
            <Textarea
              id="standup-finished"
              name="yesterday"
              className="min-h-23"
              value={draft.yesterday}
              maxLength={standupLimits.yesterday}
              readOnly={pending}
              onChange={onChange}
            />
          </Field>

          <StandupGoalRows
            rows={draft.goals}
            standup={standup}
            unfinished={unfinished}
            pending={pending}
            showRequired={showRequired}
            onChange={(goals) => setFormData((previous) => ({ ...previous, goals }))}
            onToggle={(goalId, done) => {
              if (standup) {
                toggle.mutate({ standupId: standup.id, goalId, done });
              }
            }}
          />
          {toggle.isError ? (
            <p role="alert" className="text-sm text-destructive">
              Could not save that change. Try again.
            </p>
          ) : null}

          <Field className="gap-1.5">
            <FieldLabel htmlFor="standup-blockers">Blockers (optional)</FieldLabel>
            <Input
              id="standup-blockers"
              name="blockers"
              value={draft.blockers}
              maxLength={standupLimits.blockers}
              readOnly={pending}
              onChange={onChange}
            />
          </Field>

          {post.isError || save.isError ? (
            <p role="alert" className="text-sm text-destructive">
              Could not {standup ? "save" : "post"} your standup. Try again.
            </p>
          ) : null}
        </FieldGroup>
      </CardContent>

      <CardFooter className="mx-(--card-spacing) flex-wrap gap-3 rounded-none border-t px-0">
        {club ? (
          <p className="text-sm text-muted-foreground tabular-nums">
            Visible to {club.name} ({club.memberCount}{" "}
            {club.memberCount === 1 ? "member" : "members"})
          </p>
        ) : null}
        {/* Stays focusable so keyboard users keep their place after saving. */}
        <Button
          type="submit"
          className="ml-auto aria-disabled:pointer-events-none aria-disabled:opacity-50"
          disabled={pending || isUnchanged}
          focusableWhenDisabled
        >
          {buttonLabel}
        </Button>
        <p role="status" className="sr-only">
          {status}
        </p>
      </CardFooter>
    </form>
  );
}
