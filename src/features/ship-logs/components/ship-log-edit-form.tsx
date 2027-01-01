"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateShipLog } from "@/features/ship-logs/hooks/use-ship-log-mutations";
import { shipLogLimits } from "@/features/ship-logs/lib/ship-logs-content";
import type { ShipLogDetail } from "@/features/ship-logs/types/ship-logs-types";

/**
 * Edits the title and description of a ship log, inside its summary card. Nothing else about a
 * ship log can change. A failed save shows a message and keeps the typed text.
 *
 * @packageDocumentation
 */

type ShipLogEditFormProps = {
  shipLog: ShipLogDetail;
  onSaved: () => void;
  onCancel: () => void;
};

const titleId = "ship-log-title";
const titleErrorId = `${titleId}-error`;
const descriptionId = "ship-log-description";
/** Buttons stay focusable while saving, so keyboard users keep their place if it fails. */
const savingClass = "aria-disabled:pointer-events-none aria-disabled:opacity-50";

export function ShipLogEditForm({ shipLog, onSaved, onCancel }: ShipLogEditFormProps) {
  const [title, setTitle] = useState(shipLog.summary);
  const [description, setDescription] = useState(shipLog.description ?? "");
  const [showRequired, setShowRequired] = useState(false);
  /** Blocks a second submit before React has rendered the pending state. */
  const isSaving = useRef(false);
  const update = useUpdateShipLog();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving.current) {
      return;
    }
    const summary = title.trim();
    if (summary === "") {
      setShowRequired(true);
      document.getElementById(titleId)?.focus();
      return;
    }
    isSaving.current = true;
    update.mutate(
      { id: shipLog.id, summary, description: description.trim() || null },
      {
        onSuccess: onSaved,
        onSettled: () => {
          isSaving.current = false;
        },
      },
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label="Edit summary"
      className="flex flex-col gap-4 pt-2"
    >
      <Field className="gap-1.5">
        <FieldLabel htmlFor={titleId}>Title</FieldLabel>
        <Input
          id={titleId}
          value={title}
          maxLength={shipLogLimits.summary}
          autoFocus
          required
          readOnly={update.isPending}
          aria-invalid={showRequired}
          aria-describedby={showRequired ? titleErrorId : undefined}
          onChange={(event) => {
            setTitle(event.target.value);
            setShowRequired(false);
          }}
        />
        {showRequired ? <FieldError id={titleErrorId}>Enter a title.</FieldError> : null}
      </Field>
      <Field className="gap-1.5">
        <FieldLabel htmlFor={descriptionId}>Description (optional)</FieldLabel>
        <Textarea
          id={descriptionId}
          value={description}
          maxLength={shipLogLimits.description}
          rows={3}
          className="min-h-23"
          readOnly={update.isPending}
          onChange={(event) => setDescription(event.target.value)}
        />
      </Field>
      {update.isError ? (
        <p role="alert" className="text-sm text-destructive">
          Could not save your changes. Try again.
        </p>
      ) : null}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          className={savingClass}
          disabled={update.isPending}
          focusableWhenDisabled
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className={savingClass}
          disabled={update.isPending}
          focusableWhenDisabled
        >
          {update.isPending ? "Saving…" : "Save"}
        </Button>
      </div>
    </form>
  );
}
