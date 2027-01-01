"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  useAcceptSuggestion,
  useDismissSuggestion,
} from "@/features/ship-logs/hooks/use-ship-log-mutations";
import {
  formatCommitCount,
  formatRecentDay,
  shipLogLimits,
} from "@/features/ship-logs/lib/ship-logs-content";
import type { ShipLogSuggestion } from "@/features/ship-logs/types/ship-logs-types";

/**
 * One GitHub suggestion: confirm it, edit its text and confirm, or dismiss it (US-D5). The card
 * stays until the action succeeds; a failure shows a message here and keeps any edited text.
 *
 * @packageDocumentation
 */

type SuggestionCardProps = {
  suggestion: ShipLogSuggestion;
  today: Date;
  /** Runs just before the card is removed, with a message for screen readers. */
  onRemove: (message: string) => void;
};

/** Buttons stay focusable while saving, so keyboard users keep their place if it fails. */
const savingButton = {
  size: "sm",
  focusableWhenDisabled: true,
  className: "aria-disabled:pointer-events-none aria-disabled:opacity-50",
} as const;

export function SuggestionCard({ suggestion, today, onRemove }: SuggestionCardProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [showRequired, setShowRequired] = useState(false);
  const [hasEdited, setHasEdited] = useState(false);
  /** Blocks a second click before React has rendered the pending state. */
  const isSaving = useRef(false);
  const accept = useAcceptSuggestion((shipLog) => onRemove(`Confirmed: ${shipLog.summary}`));
  const dismiss = useDismissSuggestion(() => onRemove(`Dismissed: ${suggestion.summary}`));

  const pending = accept.isPending || dismiss.isPending;
  const inputId = `summary-${suggestion.id}`;
  const errorId = `${inputId}-error`;
  const onSettled = () => {
    isSaving.current = false;
  };

  function confirm(summary: string) {
    if (isSaving.current) {
      return;
    }
    isSaving.current = true;
    dismiss.reset();
    accept.mutate({ suggestionId: suggestion.id, summary }, { onSettled });
  }

  function onDismiss() {
    if (isSaving.current) {
      return;
    }
    isSaving.current = true;
    accept.reset();
    dismiss.mutate(suggestion.id, { onSettled });
  }

  function onEdit() {
    accept.reset();
    dismiss.reset();
    setHasEdited(true);
    setDraft(suggestion.summary);
  }

  function onCancel() {
    accept.reset();
    setShowRequired(false);
    setDraft(null);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const summary = draft?.trim() ?? "";
    if (summary === "") {
      setShowRequired(true);
      document.getElementById(inputId)?.focus();
      return;
    }
    confirm(summary);
  }

  const details = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Badge variant="secondary" className="max-w-full font-mono">
        <span className="truncate">{suggestion.repository}</span>
      </Badge>
      <p className="text-xs text-muted-foreground tabular-nums">
        <time dateTime={suggestion.date}>{formatRecentDay(suggestion.date, today)}</time> ·{" "}
        {formatCommitCount(suggestion.commitMessages.length)}
      </p>
    </div>
  );
  const commits = (
    <p className="truncate font-mono text-xs text-muted-foreground">
      {suggestion.commitMessages.join(" · ")}
    </p>
  );
  const error =
    accept.isError || dismiss.isError ? (
      <p role="alert" className="text-sm text-destructive">
        Could not {accept.isError ? "confirm" : "dismiss"} this suggestion. Try again.
      </p>
    ) : null;
  const footerLayout =
    "mx-(--card-spacing) mt-auto flex-wrap gap-2 rounded-none border-t px-0 [.border-t]:pt-3";

  return (
    <Card className="h-full [--card-spacing:--spacing(5)]">
      {draft === null ? (
        <>
          <CardContent className="gap-2">
            {details}
            <h3 className="text-base font-medium break-words">{suggestion.summary}</h3>
            {commits}
            {error}
          </CardContent>
          <CardFooter className={footerLayout}>
            <Button
              {...savingButton}
              disabled={pending}
              onClick={() => confirm(suggestion.summary)}
            >
              {accept.isPending ? "Confirming…" : "Confirm"}
            </Button>
            {/* Mounts again after "Cancel", which is when it takes the focus back. */}
            <Button
              {...savingButton}
              variant="outline"
              disabled={pending}
              autoFocus={hasEdited}
              onClick={onEdit}
            >
              Edit
            </Button>
            <Button {...savingButton} variant="outline" disabled={pending} onClick={onDismiss}>
              {dismiss.isPending ? "Dismissing…" : "Dismiss"}
            </Button>
          </CardFooter>
        </>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex h-full flex-col gap-(--card-spacing)">
          <CardContent className="gap-2">
            {details}
            <Field className="gap-1.5">
              <FieldLabel htmlFor={inputId}>What did you ship?</FieldLabel>
              <Input
                id={inputId}
                value={draft}
                maxLength={shipLogLimits.summary}
                autoFocus
                required
                readOnly={pending}
                aria-invalid={showRequired}
                aria-describedby={showRequired ? errorId : undefined}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setShowRequired(false);
                }}
              />
              {showRequired ? <FieldError id={errorId}>Enter what you shipped.</FieldError> : null}
            </Field>
            {commits}
            {error}
          </CardContent>
          <CardFooter className={footerLayout}>
            <Button {...savingButton} type="submit" disabled={pending}>
              {accept.isPending ? "Saving…" : "Save and confirm"}
            </Button>
            <Button
              {...savingButton}
              type="button"
              variant="outline"
              disabled={pending}
              onClick={onCancel}
            >
              Cancel
            </Button>
          </CardFooter>
        </form>
      )}
    </Card>
  );
}
