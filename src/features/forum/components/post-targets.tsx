import { Check } from "lucide-react";
import Link from "next/link";

import { Toggle } from "@/components/ui/toggle";
import type { PostTarget } from "@/features/forum/types/forum-types";

/**
 * Where a post is published, as toggles in the composer, and the link to scheduling (Pro).
 *
 * @packageDocumentation
 */

export const postTargets: PostTarget[] = ["startupsclub", "linkedin"];

export const targetNames: Record<PostTarget, string> = {
  startupsclub: "StartupsClub",
  linkedin: "LinkedIn",
};

type PostTargetsProps = {
  selected: PostTarget[];
  disabled: boolean;
  onToggle: (target: PostTarget, isSelected: boolean) => void;
};

export function PostTargets({ selected, disabled, onToggle }: PostTargetsProps) {
  return (
    <div role="group" aria-label="Publish to" className="flex flex-wrap items-center gap-2">
      {postTargets.map((target) => {
        const isSelected = selected.includes(target);
        return (
          <Toggle
            key={target}
            variant="outline"
            size="sm"
            pressed={isSelected}
            disabled={disabled}
            className="rounded-full text-xs text-muted-foreground shadow-none aria-pressed:border-primary-text aria-pressed:bg-accent aria-pressed:text-primary-text"
            onPressedChange={(pressed) => onToggle(target, pressed)}
          >
            {isSelected ? <Check aria-hidden="true" className="size-3.5" /> : null}
            {targetNames[target]} · Now
          </Toggle>
        );
      })}
      <Link
        href="/pricing"
        className="rounded-sm px-1 text-xs text-primary-text outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        Schedule (Pro)
      </Link>
    </div>
  );
}
