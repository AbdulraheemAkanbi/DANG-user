"use client";

import * as React from "react";
import { Check, X } from "lucide-react";

import { Button } from "@/components/ui/button";

type HistorySelectionBarProps = {
  count: number;
  onSelectAll: () => void;
  onRemove: () => void;
  onClose: () => void;
};

export function HistorySelectionBar({
  count,
  onSelectAll,
  onRemove,
  onClose,
}: HistorySelectionBarProps) {
  return (
    <div className="sticky top-[53px] z-20 -mx-1 flex items-center justify-between gap-3 rounded-2xl bg-primary-500 px-4 py-3 text-white shadow-md sm:top-14">
      <div className="flex items-center gap-2 text-sm font-bold">
        <Check className="size-4" />
        {count} selected
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onSelectAll}
          className="rounded-full px-3 py-1.5 text-sm font-medium text-white/95 hover:bg-white/10"
        >
          Select all
        </button>
        <Button
          type="button"
          size="sm"
          className="h-9 rounded-full bg-white px-4 font-bold text-primary-500 hover:bg-white/90"
          onClick={onRemove}
        >
          Remove
        </Button>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex size-8 items-center justify-center rounded-full hover:bg-white/10"
          aria-label="Close selection"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}