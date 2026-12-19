"use client";

import * as React from "react";
import { ChevronRight, Link2 } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { ProfileLink } from "@/lib/profile-data";

type ProfileLinksPopoverProps = {
  links: ProfileLink[];
};

export const ProfileLinksPopover = React.memo(function ProfileLinksPopover({
  links,
}: ProfileLinksPopoverProps) {
  if (links.length === 0) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-500 transition-colors hover:text-primary-600"
        >
          <Link2 className="size-4" strokeWidth={1.5} />
          Links
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        className="w-[min(320px,calc(100vw-2rem))] rounded-2xl border-neutral-border p-0 shadow-[0_8px_30px_rgba(26,26,26,0.12)]"
      >
        <div className="border-b border-neutral-border px-4 py-3">
          <h3 className="text-sm font-bold text-neutral-black">Links</h3>
        </div>
        <ul>
          {links.map((item) => (
            <li key={item.id}>
              <a
                href={`https://${item.url}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 border-b border-neutral-border px-4 py-3 transition-colors last:border-b-0 hover:bg-neutral-surface"
              >
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-500">
                  <Link2 className="size-4" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block text-sm font-bold text-neutral-black">
                    {item.label}
                  </span>
                  <span className="block truncate text-xs text-neutral-placeholder">
                    {item.url}
                  </span>
                </span>
                <ChevronRight
                  className="size-4 shrink-0 text-neutral-placeholder"
                  strokeWidth={2}
                />
              </a>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
});