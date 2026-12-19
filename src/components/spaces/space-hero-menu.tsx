"use client";

import * as React from "react";
import { LogOut, MoreHorizontal } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type SpaceHeroMenuProps = {
  onExit: () => void;
};

export function SpaceHeroMenu({ onExit }: SpaceHeroMenuProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-full border border-neutral-border text-neutral-dark hover:bg-neutral-surface"
          aria-label="Space options"
        >
          <MoreHorizontal className="size-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[220px] rounded-2xl border-neutral-border p-2 shadow-[0_8px_30px_rgba(26,26,26,0.12)]"
      >
        <button
          type="button"
          onClick={onExit}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-secondary-500 transition-colors hover:bg-secondary-50"
        >
          <LogOut className="size-[18px] shrink-0" />
          Exit this space
        </button>
      </PopoverContent>
    </Popover>
  );
}