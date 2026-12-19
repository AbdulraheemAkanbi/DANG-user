"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  SISTER_CATEGORIES,
  type SisterCategory,
} from "@/lib/sisters-data";
import { cn } from "@/lib/utils";
import type { ProfileInterest } from "@/types/auth";

const INTEREST_OPTIONS = SISTER_CATEGORIES.filter(
  (c): c is Exclude<SisterCategory, "All"> => c !== "All",
);

export type SistersInterestFilter = ProfileInterest | undefined;

type SistersInterestFilterSelectProps = {
  value: SistersInterestFilter;
  onChange: (value: SistersInterestFilter) => void;
  className?: string;
};

export function SistersInterestFilterSelect({
  value,
  onChange,
  className,
}: SistersInterestFilterSelectProps) {
  const [open, setOpen] = React.useState(false);

  const label = value?.trim() || "All interests";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Filter by interest"
          className={cn(
            "inline-flex h-9 max-w-[min(100%,11.5rem)] items-center gap-1 rounded-full border border-neutral-border bg-neutral-white px-3 text-sm font-medium text-neutral-dark",
            open && "border-primary-500 ring-2 ring-primary-500/30",
            className,
          )}
        >
          <span className="truncate">{label}</span>
          <ChevronDown
            className={cn(
              "size-4 shrink-0 transition-transform",
              open && "rotate-180",
            )}
            strokeWidth={2}
          />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-52 p-1.5" align="end">
        <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wide text-primary-500">
          Interest
        </p>
        <button
          type="button"
          className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm text-neutral-dark hover:bg-neutral-surface"
          onClick={() => {
            onChange(undefined);
            setOpen(false);
          }}
        >
          All interests
          {!value ? (
            <Check className="size-4 text-primary-500" strokeWidth={2.5} />
          ) : null}
        </button>
        {INTEREST_OPTIONS.map((option) => {
          const selected = value === option;
          return (
            <button
              key={option}
              type="button"
              className={cn(
                "flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm text-neutral-dark hover:bg-neutral-surface",
                selected && "bg-neutral-surface/80",
              )}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              {option}
              {selected ? (
                <Check className="size-4 text-primary-500" strokeWidth={2.5} />
              ) : null}
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}