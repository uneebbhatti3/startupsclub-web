"use client";

import { GitCommitHorizontal } from "lucide-react";
import { useRef, useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { MemberAvatar } from "@/features/forum/components/member-avatar";
import { emptyDraft } from "@/features/forum/components/message-form";
import type { Draft } from "@/features/forum/components/message-form";
import { postTargets, PostTargets, targetNames } from "@/features/forum/components/post-targets";
import { ShipLogAttachment } from "@/features/forum/components/ship-log-attachment";
import { ShipLogPicker } from "@/features/forum/components/ship-log-picker";
import { useComposer } from "@/features/forum/hooks/use-composer";
import { usePublishPost } from "@/features/forum/hooks/use-post-mutations";
import { MAX_POST_LENGTH } from "@/features/forum/lib/forum-content";
import type { PostTarget } from "@/features/forum/types/forum-types";

/**
 * Write a post, attach a ship log, and publish to StartupsClub, LinkedIn or both (US-P1). The
 * form clears only once publishing has succeeded. Nothing is really sent to LinkedIn yet.
 *
 * @packageDocumentation
 */

type PostComposerProps = {
  memberName: string;
  /** Tells screen readers what happened. */
  onAnnounce: (message: string) => void;
};

export function PostComposer({ memberName, onAnnounce }: PostComposerProps) {
  const composer = useComposer().data;
  const publish = usePublishPost();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [targets, setTargets] = useState<PostTarget[]>(postTargets);
  const [note, setNote] = useState("");
  const textarea = useRef<HTMLTextAreaElement>(null);

  const isPublishing = draft.status === "sending";
  const isEmpty = draft.text.trim() === "";

  function toggleTarget(target: PostTarget, isSelected: boolean) {
    const next = postTargets.filter((item) =>
      item === target ? isSelected : targets.includes(item),
    );
    if (next.length === 0) {
      setNote("Choose at least one");
      return;
    }
    setNote("");
    setTargets(next);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isEmpty || isPublishing) {
      return;
    }
    setNote("");
    setDraft({ ...draft, status: "sending" });
    try {
      const post = await publish.mutateAsync({
        text: draft.text.trim(),
        shipLogId: draft.shipLog?.id ?? null,
        targets,
      });
      setDraft(emptyDraft);
      if (post) {
        onAnnounce("Post published");
      } else {
        setNote("Published to LinkedIn");
      }
    } catch {
      setDraft({ ...draft, status: "failed" });
    }
  }

  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <form
        aria-label="New post"
        onSubmit={(event) => void onSubmit(event)}
        className="flex flex-col gap-(--card-spacing)"
      >
        <CardContent>
          <div className="flex items-center gap-3">
            <MemberAvatar name={memberName} size="lg" />
            <div className="min-w-0">
              <p className="font-medium">{memberName}</p>
              <p className="text-xs text-muted-foreground tabular-nums">
                Publish to {targets.map((target) => targetNames[target]).join(" and ")}
                {composer
                  ? ` · ${composer.aiPostsLeft} of ${composer.aiPostsLimit} AI posts left this month`
                  : null}
              </p>
            </div>
          </div>
          <Textarea
            ref={textarea}
            aria-label="Write a post"
            placeholder="Share what you shipped, learned, or unblocked today..."
            className="max-h-96 min-h-23"
            value={draft.text}
            maxLength={MAX_POST_LENGTH}
            readOnly={isPublishing}
            onChange={(event) => {
              setNote("");
              setDraft({ ...draft, text: event.target.value, status: "idle" });
            }}
          />
          {draft.shipLog ? (
            <ShipLogAttachment
              label="Linked ship log"
              shipLog={draft.shipLog}
              disabled={isPublishing}
              onRemove={() => {
                setDraft({ ...draft, shipLog: null });
                textarea.current?.focus();
              }}
            />
          ) : (
            <ShipLogPicker
              focusAfterSelect={textarea}
              trigger={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="self-start"
                  disabled={isPublishing}
                >
                  <GitCommitHorizontal />
                  Attach ship log
                </Button>
              }
              onSelect={(shipLog) => setDraft({ ...draft, shipLog })}
            />
          )}
          {draft.status === "failed" ? (
            <p role="alert" className="text-sm text-destructive">
              Could not publish your post. Your text is still here, so you can try again.
            </p>
          ) : null}
        </CardContent>

        <CardFooter className="mx-(--card-spacing) flex-wrap gap-3 rounded-none border-t px-0 [.border-t]:pt-4">
          <PostTargets selected={targets} disabled={isPublishing} onToggle={toggleTarget} />
          {/* Stays focusable, so keyboard users keep their place after publishing. */}
          <Button
            type="submit"
            disabled={isEmpty || isPublishing}
            focusableWhenDisabled
            className="ml-auto aria-disabled:pointer-events-none aria-disabled:opacity-50 max-sm:w-full"
          >
            {isPublishing ? "Publishing…" : "Publish post"}
          </Button>
          <p role="status" className="w-full text-sm text-muted-foreground empty:hidden">
            {note}
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
