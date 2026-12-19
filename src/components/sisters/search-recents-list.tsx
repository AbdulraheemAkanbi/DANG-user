"use client";

import * as React from "react";
import { X } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { getAvatarImageSrc } from "@/lib/marketing-images";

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
};

export const SearchRecentsList = React.memo(function SearchRecentsList({
  items,
  onRemove,
  onClearAll,
}: SearchRecentsListProps) {
  if (items.length === 0) return null;

  return (
  <section className="mt-6">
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
      <ul className="mt-3 divide-y divide-neutral-border rounded-2xl border border-neutral-border bg-neutral-white">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-3 px-4 py-3 first:rounded-t-2xl last:rounded-b-2xl"
          >
            <Avatar
              initials={item.initials}
              color={item.color}
              src={getAvatarImageSrc(item.id)}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-neutral-black">
                {item.name}
              </p>
              <p className="truncate text-sm text-neutral-placeholder">
                {item.handle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-placeholder transition-colors hover:bg-neutral-surface hover:text-neutral-dark"
              aria-label={`Remove ${item.name} from recents`}
            >
              <X className="size-4" strokeWidth={2} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
});