"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { HistoryShowFilter, HistorySortOrder } from "@/lib/history-data";
import { cn } from "@/lib/utils";

const ORDER_OPTIONS: { id: HistorySortOrder; label: string }[] = [
  { id: "newest", label: "Newest first" },
  { id: "oldest", label: "Oldest first" },
];

const SHOW_OPTIONS: { id: HistoryShowFilter; label: string }[] = [
  { id: "everything", label: "Everything" },
  { id: "posts", label: "Posts only" },
  { id: "spaces", label: "From Spaces only" },
  { id: "media", label: "With media only" },
];

type HistorySortPopoverProps = {
  order: HistorySortOrder;
  show: HistoryShowFilter;
  onOrderChange: (order: HistorySortOrder) => void;
  onShowChange: (show: HistoryShowFilter) => void;
};

export function HistorySortPopover({
  order,
  show,
  onOrderChange,
  onShowChange,
}: HistorySortPopoverProps) {
  const triggerLabel =
    ORDER_OPTIONS.find((o) => o.id === order)?.label ?? "Newest first";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm font-medium text-neutral-dark transition-colors hover:bg-neutral-surface"
        >
          {triggerLabel}
          <ChevronDown className="size-4 text-neutral-placeholder" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[220px] rounded-2xl border-neutral-border p-2 shadow-[0_8px_30px_rgba(26,26,26,0.12)]"
      >
        <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-neutral-placeholder">
          Order
        </p>
        {ORDER_OPTIONS.map((opt) => (
          <SortRow
            key={opt.id}
            label={opt.label}
            selected={order === opt.id}
            onClick={() => onOrderChange(opt.id)}
          />
        ))}
        <div className="mx-2 my-1.5 h-px bg-neutral-border" />
        <p className="px-3 pb-1 pt-1 text-[10px] font-bold uppercase tracking-wide text-neutral-placeholder">
          Show
        </p>
        {SHOW_OPTIONS.map((opt) => (
          <SortRow
            key={opt.id}
            label={opt.label}
            selected={show === opt.id}
            onClick={() => onShowChange(opt.id)}
          />
        ))}
      </PopoverContent>
    </Popover>
  );
}

function SortRow({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors",
        selected
          ? "bg-primary-50 text-primary-500"
          : "text-neutral-black hover:bg-neutral-surface"
      )}
    >
      {label}
      {selected ? <Check className="size-4 shrink-0" /> : <span className="size-4" />}
    </button>
  );
}