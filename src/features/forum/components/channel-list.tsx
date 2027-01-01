"use client";

import { Hash, Lock } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Channel } from "@/features/forum/types/forum-types";
import { cn } from "@/lib/utils";

/**
 * The channels to choose from: a list beside the messages from `lg`, and a select above them on
 * smaller screens. A dot marks unread messages and a lock marks the member's own club channel.
 *
 * @packageDocumentation
 */

function ChannelName({ channel }: { channel: Channel }) {
  const Icon = channel.isPrivate ? Lock : Hash;
  return (
    <span className="flex min-w-0 flex-1 items-center gap-2">
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      <span className="truncate">{channel.name}</span>
      {channel.isPrivate ? <span className="sr-only">, private</span> : null}
      {channel.hasUnread ? (
        <>
          <span className="sr-only">, unread</span>
          <span aria-hidden="true" className="ml-auto size-1.5 shrink-0 rounded-full bg-primary" />
        </>
      ) : null}
    </span>
  );
}

function ActiveCount({ count, className }: { count: number; className?: string }) {
  return (
    <p className={cn("flex justify-between gap-2 text-xs text-muted-foreground", className)}>
      Active now <span className="text-foreground tabular-nums">{count}</span>
    </p>
  );
}

type ChannelListProps = {
  channels: Channel[];
  selected: Channel;
  onSelect: (channelId: string) => void;
};

export function ChannelList({ channels, selected, onSelect }: ChannelListProps) {
  return (
    <div className="border-b bg-sidebar p-3 lg:col-span-3 lg:flex lg:min-h-0 lg:flex-col lg:border-r lg:border-b-0">
      <div className="flex items-center gap-3 lg:hidden">
        <Select
          value={selected.id}
          onValueChange={(channelId) => {
            if (channelId) {
              onSelect(channelId);
            }
          }}
        >
          <SelectTrigger aria-label="Channel" className="min-w-0 flex-1 bg-background">
            <SelectValue>
              <ChannelName channel={selected} />
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {channels.map((channel) => (
              <SelectItem key={channel.id} value={channel.id}>
                <ChannelName channel={channel} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <ActiveCount count={selected.activeCount} className="shrink-0" />
      </div>

      <div className="hidden min-h-0 flex-1 flex-col gap-1 lg:flex">
        <h2 className="px-2 pb-1 text-xs tracking-wider text-muted-foreground uppercase">
          Channels
        </h2>
        <ul aria-label="Channels" className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
          {channels.map((channel) => {
            const isSelected = channel.id === selected.id;
            return (
              <li key={channel.id}>
                <button
                  type="button"
                  aria-current={isSelected ? "true" : undefined}
                  className="flex w-full items-center rounded-md px-2.5 py-1.5 text-left font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset aria-[current]:bg-muted aria-[current]:text-foreground aria-[current]:[&_svg]:text-primary-text"
                  onClick={() => onSelect(channel.id)}
                >
                  <ChannelName channel={channel} />
                </button>
              </li>
            );
          })}
        </ul>
        <ActiveCount count={selected.activeCount} className="border-t px-2 pt-3" />
      </div>
    </div>
  );
}
