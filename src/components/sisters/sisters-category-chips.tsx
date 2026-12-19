"use client";

import * as React from "react";

import {
  SISTER_CATEGORIES,
  type SisterCategory,
} from "@/lib/sisters-data";
import { cn } from "@/lib/utils";

type SistersCategoryChipsProps = {
  value: SisterCategory;
  onChange: (value: SisterCategory) => void;
  className?: string;
};

export const SistersCategoryChips = React.memo(function SistersCategoryChips({
  value,
  onChange,
  className,
}: SistersCategoryChipsProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {SISTER_CATEGORIES.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => onChange(cat)}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
            value === cat
              ? "bg-primary-500 text-white"
              : "border border-neutral-border bg-neutral-white text-neutral-dark hover:bg-neutral-surface"
          )}
        >
          {cat}
        </button>
      ))}
    </div>
  );
});