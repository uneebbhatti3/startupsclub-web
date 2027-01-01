"use client";

import { useRef } from "react";
import type { ReactElement, RefObject } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useComposer } from "@/features/forum/hooks/use-composer";
import type { AttachedShipLog } from "@/features/forum/types/forum-types";

/**
 * Menu of the member's own ship logs, to attach one to a message or a post. The caller passes the
 * button that opens it.
 *
 * @packageDocumentation
 */

type ShipLogPickerProps = {
  trigger: ReactElement;
  /** Takes the focus once a ship log is chosen, so the member can go on writing. */
  focusAfterSelect: RefObject<HTMLElement | null>;
  onSelect: (shipLog: AttachedShipLog) => void;
};

export function ShipLogPicker({ trigger, focusAfterSelect, onSelect }: ShipLogPickerProps) {
  const { data, isError, isFetching, refetch } = useComposer();
  const shipLogs = data?.shipLogs;
  const hasSelected = useRef(false);

  let note: string | null = null;
  if (!shipLogs) {
    note = isError && !isFetching ? "Could not load your ship logs." : "Loading…";
  } else if (shipLogs.length === 0) {
    note = "You have no ship logs yet.";
  }

  return (
    <DropdownMenu
      onOpenChange={(isOpen) => {
        if (isOpen) {
          hasSelected.current = false;
        }
      }}
    >
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent
        className="w-80 max-w-[calc(100vw-2rem)]"
        finalFocus={() => (hasSelected.current ? focusAfterSelect.current : true)}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>Attach a ship log</DropdownMenuLabel>
          {note ? (
            <p role="status" className="px-2 py-1.5 text-sm text-muted-foreground">
              {note}
            </p>
          ) : null}
          {isError && !shipLogs ? (
            <DropdownMenuItem closeOnClick={false} onClick={() => void refetch()}>
              Retry
            </DropdownMenuItem>
          ) : null}
          {shipLogs?.map((shipLog) => (
            <DropdownMenuItem
              key={shipLog.id}
              className="flex-col items-start gap-0.5"
              onClick={() => {
                hasSelected.current = true;
                onSelect(shipLog);
              }}
            >
              <span className="line-clamp-2">{shipLog.summary}</span>
              <span className="font-mono text-xs text-muted-foreground">{shipLog.repository}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
