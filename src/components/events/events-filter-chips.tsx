"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export const EventsFilterChips = React.memo(function EventsFilterChips({
  items,
  value,
  onChange,
  className,
}: {
  items: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              active
                ? "bg-primary-500 text-white"
                : "border border-neutral-border bg-neutral-white text-neutral-dark hover:bg-neutral-surface"
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
});