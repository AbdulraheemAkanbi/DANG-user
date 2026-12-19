"use client";

import * as React from "react";
import { Search, X } from "lucide-react";

import { cn } from "@/lib/utils";

type SisterSearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
  inputClassName?: string;
};

export const SisterSearchInput = React.memo(function SisterSearchInput({
  value,
  onChange,
  onClear,
  placeholder = "Search people",
  autoFocus,
  className,
  inputClassName,
}: SisterSearchInputProps) {
  const hasValue = value.length > 0;

  const clear = React.useCallback(() => {
    onChange("");
    onClear?.();
  }, [onChange, onClear]);

  return (
    <div className={cn("relative w-full", className)}>
      <Search
        className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-neutral-placeholder"
        strokeWidth={1.25}
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={cn(
          "h-12 w-full rounded-2xl border border-neutral-border bg-neutral-white",
          "pl-12 text-sm text-neutral-black outline-none",
          hasValue ? "border-primary-500 pr-12" : "pr-4",
          "placeholder:text-neutral-placeholder",
          "focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15",
          inputClassName
        )}
      />
      {hasValue ? (
        <button
          type="button"
          onClick={clear}
          className="absolute right-3 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-neutral-surface text-neutral-dark transition-colors hover:bg-neutral-border"
          aria-label="Clear search"
        >
          <X className="size-3.5" strokeWidth={1.75} />
        </button>
      ) : null}
    </div>
  );
});