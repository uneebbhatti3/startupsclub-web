import { GitCommitHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { AttachedShipLog } from "@/features/forum/types/forum-types";
import { cn } from "@/lib/utils";

/**
 * The row that shows an attached ship log, on messages and posts and while writing them.
 *
 * @packageDocumentation
 */

type ShipLogAttachmentProps = {
  shipLog: AttachedShipLog;
  label?: string;
  /** Adds a remove button. */
  onRemove?: () => void;
  disabled?: boolean;
  /** Posts use a neutral icon instead of the blue one. */
  hasNeutralIcon?: boolean;
};

export function ShipLogAttachment({
  shipLog,
  label = "Ship log",
  hasNeutralIcon = false,
  onRemove,
  disabled,
}: ShipLogAttachmentProps) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-md border bg-background px-3 py-2">
      <GitCommitHorizontal
        aria-hidden="true"
        className={cn(
          "size-4 shrink-0",
          hasNeutralIcon ? "text-muted-foreground" : "text-primary-text",
        )}
      />
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
        <p className="min-w-0 text-sm break-words">
          {label}: <span className="font-medium">{shipLog.summary}</span>
        </p>
        <p className="min-w-0 font-mono text-xs break-all text-muted-foreground">
          {shipLog.repository}
        </p>
      </div>
      {onRemove ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="-mr-1.5 shrink-0"
          aria-label={`Remove ship log: ${shipLog.summary}`}
          disabled={disabled}
          onClick={onRemove}
        >
          <X />
        </Button>
      ) : null}
    </div>
  );
}
