"use client";

import * as React from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

export type ActiveFilterChip = {
  id: string;
  label: string;
};

type EventsActiveFiltersProps = {
  items: ActiveFilterChip[];
  onRemove: (id: string) => void;
  className?: string;
};

export const EventsActiveFilters = React.memo(function EventsActiveFilters({
  items,
  onRemove,
  className,
}: EventsActiveFiltersProps) {
  if (items.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-2 text-sm", className)}>
      <span className="text-neutral-secondary">Active filters:</span>
      {items.map((item) => (
        <span
          key={item.id}
          className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700"
        >
          {item.label}
          <button
            type="button"
            className="inline-flex size-5 items-center justify-center rounded-full text-primary-600 transition-colors hover:bg-primary-100"
            aria-label={`Remove ${item.label} filter`}
            onClick={() => onRemove(item.id)}
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
    </div>
  );
});