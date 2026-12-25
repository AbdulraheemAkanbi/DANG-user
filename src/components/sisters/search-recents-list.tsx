"use client";

import * as React from "react";
import { X } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { getAvatarImageSrc } from "@/lib/marketing-images";
import { cn } from "@/lib/utils";

export type SearchRecentItem = {
  id: string;
  name: string;
  handle: string;
  initials: string;
  color: string;
};

type SearchRecentsListProps = {
  items: SearchRecentItem[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
  className?: string;
};

export const SearchRecentsList = React.memo(function SearchRecentsList({
  items,
  onRemove,
  onClearAll,
  className,
}: SearchRecentsListProps) {
  if (items.length === 0) return null;

  return (
    <section className={cn("mt-6", className)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-bold uppercase tracking-wide text-neutral-placeholder">
          Recents
        </h2>
        <button
          type="button"
          onClick={onClearAll}
          className="text-sm font-medium text-primary-500 transition-colors hover:text-primary-600"
        >
          Clear all
        </button>
      </div>

      <div
        className="mt-3 max-h-[320px] w-full overflow-y-auto overscroll-y-contain rounded-2xl border border-neutral-border bg-neutral-white"
        aria-label="Recent searches"
      >
        <ul className="divide-y divide-neutral-border">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-2.5 px-3 py-2 first:pt-2.5 last:pb-2.5"
            >
              <Avatar
                initials={item.initials}
                color={item.color}
                src={getAvatarImageSrc(item.id)}
                size="md"
                className="size-9 shrink-0"
              />
              <span className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-bold text-neutral-black">
                  {item.name}
                </p>
                <p className="truncate text-xs text-neutral-placeholder">
                  {item.handle}
                </p>
              </span>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-neutral-placeholder transition-colors hover:bg-neutral-surface hover:text-neutral-dark"
                aria-label={`Remove ${item.name} from recents`}
              >
                <X className="size-3.5" strokeWidth={2} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
});