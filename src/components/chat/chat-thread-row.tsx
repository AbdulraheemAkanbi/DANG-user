"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, Link2, Mic, Star } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import type { GroupThread, PersonalThread } from "@/lib/chat-data";
import { cn } from "@/lib/utils";

type PersonalRowProps = {
  thread: PersonalThread;
  href: string;
  active?: boolean;
  promo?: boolean;
};

export const ChatPersonalRow = React.memo(function ChatPersonalRow({
  thread,
  href,
  active,
  promo,
}: PersonalRowProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors",
        active ? "bg-primary-50" : "hover:bg-neutral-surface",
        promo && "border border-primary-100 bg-primary-50/40"
      )}
    >
      <span className="relative shrink-0">
        <Avatar
          initials={thread.initials}
          color={thread.color}
          src={thread.avatarUrl}
          size="md"
        />
        {thread.online ? (
          <span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-white bg-emerald-500" />
        ) : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1">
          <span className="truncate text-sm font-bold text-neutral-black">
            {thread.name}
          </span>
        </span>
        <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-neutral-secondary">
          {thread.previewIcon === "link" ? (
            <Link2 className="size-3 shrink-0" />
          ) : null}
          {thread.previewIcon === "mic" ? (
            <Mic className="size-3 shrink-0" />
          ) : null}
          {thread.preview}
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        {thread.time ? (
          <span className="text-[11px] text-neutral-placeholder">
            {thread.time}
          </span>
        ) : null}
        {thread.unread ? (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary-500 text-[10px] font-bold text-white">
            {thread.unread}
          </span>
        ) : promo ? (
          <ChevronRight className="size-4 text-neutral-placeholder" />
        ) : null}
      </span>
    </Link>
  );
});

type GroupRowProps = {
  thread: GroupThread;
  href: string;
  active?: boolean;
};

export const ChatGroupRow = React.memo(function ChatGroupRow({
  thread,
  href,
  active,
}: GroupRowProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors",
        active ? "bg-primary-50" : "hover:bg-neutral-surface"
      )}
    >
      <Avatar initials="IC" color="#817CE6" size="md" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-sm font-bold">{thread.name}</span>
          {thread.starred ? (
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
          ) : null}
        </span>
        <span className="mt-0.5 block truncate text-xs text-neutral-secondary">
          {thread.preview}
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        <span className="text-[11px] text-neutral-placeholder">
          {thread.time}
        </span>
        {thread.unread ? (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary-500 text-[10px] font-bold text-white">
            {thread.unread}
          </span>
        ) : null}
      </span>
    </Link>
  );
});