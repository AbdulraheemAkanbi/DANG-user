"use client";

import * as React from "react";
import {
  BellOff,
  BookmarkMinus,
  Flag,
  Link2,
  MoreHorizontal,
  Share,
} from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { HistoryTabId } from "@/lib/history-data";

type HistoryPostMenuProps = {
  tab: HistoryTabId;
  authorName: string;
};

export function HistoryPostMenu({ tab, authorName }: HistoryPostMenuProps) {
  const firstName = authorName.split(" ")[0];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-placeholder hover:bg-neutral-surface hover:text-neutral-dark"
          aria-label="More options"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className="size-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[240px] rounded-2xl border-neutral-border p-2 shadow-[0_8px_30px_rgba(26,26,26,0.12)]"
      >
        {tab === "bookmarks" ? (
          <MenuRow icon={BookmarkMinus} label="Remove from bookmarks" />
        ) : tab === "likes" ? (
          <MenuRow icon={BookmarkMinus} label="Remove from likes" />
        ) : (
          <MenuRow icon={BookmarkMinus} label="Remove from history" />
        )}
        <div className="mx-2 my-1 h-px bg-neutral-border" />
        <MenuRow icon={Link2} label="Copy link" />
        <MenuRow icon={Share} label="Share" />
        <div className="mx-2 my-1 h-px bg-neutral-border" />
        <MenuRow icon={BellOff} label={`Mute ${firstName}`} />
        <MenuRow icon={Flag} label="Report post" danger />
      </PopoverContent>
    </Popover>
  );
}

function MenuRow({
  icon: Icon,
  label,
  danger,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      className={
        danger
          ? "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-secondary-500 transition-colors hover:bg-secondary-50"
          : "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-black transition-colors hover:bg-neutral-surface"
      }
    >
      <Icon
        className={
          danger ? "size-[18px] text-secondary-500" : "size-[18px] text-neutral-dark"
        }
      />
      {label}
    </button>
  );
}