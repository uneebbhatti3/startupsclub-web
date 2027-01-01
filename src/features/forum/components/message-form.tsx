"use client";

import { CirclePlus } from "lucide-react";
import { useRef } from "react";
import type { FormEvent, KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ShipLogAttachment } from "@/features/forum/components/ship-log-attachment";
import { ShipLogPicker } from "@/features/forum/components/ship-log-picker";
import type { AttachedShipLog } from "@/features/forum/types/forum-types";

/**
 * The box to write and send a message, a reply or a comment. Enter sends and Shift+Enter starts a
 * new line. The parent keeps the draft, so it survives switching channels, and clears it once
 * sending has succeeded.
 *
 * @packageDocumentation
 */

export type Draft = {
  text: string;
  shipLog: AttachedShipLog | null;
  status: "idle" | "sending" | "failed";
};

export const emptyDraft: Draft = { text: "", shipLog: null, status: "idle" };

type MessageFormProps = {
  /** Names the box for screen readers, and is its placeholder. */
  label: string;
  maxLength: number;
  draft: Draft;
  /** Adds the (+) button. */
  canAttach?: boolean;
  autoFocus?: boolean;
  onChange: (draft: Draft) => void;
  onSend: () => void;
};

export function MessageForm({
  label,
  maxLength,
  draft,
  canAttach = false,
  autoFocus,
  onChange,
  onSend,
}: MessageFormProps) {
  const textarea = useRef<HTMLTextAreaElement>(null);
  const isSending = draft.status === "sending";
  const isEmpty = draft.text.trim() === "";

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isEmpty && !isSending) {
      onSend();
      textarea.current?.focus();
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // While composing (for example Urdu or Japanese input), Enter only picks the suggested word.
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2">
      {draft.shipLog ? (
        <ShipLogAttachment
          shipLog={draft.shipLog}
          disabled={isSending}
          onRemove={() => {
            onChange({ ...draft, shipLog: null });
            textarea.current?.focus();
          }}
        />
      ) : null}
      <div className="flex items-end gap-1 rounded-md border border-input bg-background p-1 transition-[box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        {canAttach ? (
          <ShipLogPicker
            focusAfterSelect={textarea}
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Attach ship log"
                disabled={isSending}
              >
                <CirclePlus />
              </Button>
            }
            onSelect={(shipLog) => onChange({ ...draft, shipLog })}
          />
        ) : null}
        <Textarea
          ref={textarea}
          aria-label={label}
          placeholder={label}
          rows={1}
          className="max-h-32 min-h-8 resize-none border-0 bg-transparent px-2 py-1 shadow-none focus-visible:ring-0 md:py-1.5 dark:bg-transparent"
          value={draft.text}
          maxLength={maxLength}
          readOnly={isSending}
          autoFocus={autoFocus}
          onKeyDown={onKeyDown}
          onChange={(event) => onChange({ ...draft, text: event.target.value, status: "idle" })}
        />
        <Button
          type="submit"
          size="sm"
          disabled={isEmpty || isSending}
          focusableWhenDisabled
          className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
        >
          {isSending ? "Sending…" : "Send"}
        </Button>
      </div>
      {draft.status === "failed" ? (
        <p role="alert" className="text-sm text-destructive">
          Could not send. Your text is still here, so you can try again.
        </p>
      ) : null}
    </form>
  );
}
