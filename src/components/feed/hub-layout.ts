import { cn } from "@/lib/utils";

/** Horizontal padding for Dang Hub — matches home feed column inset. */
export const HUB_COLUMN_PADDING = "max-[520px]:px-0 min-[521px]:px-4 sm:px-5";

/** Shared vertical rhythm between hub blocks. */
export const HUB_STACK = "space-y-4";

/**
 * Horizontal scroll rail inside the hub column. No negative margins — card
 * edges align with section titles and surfaced blocks (e.g. mood check-in).
 */
export const HUB_HORIZONTAL_RAIL = cn(
  "flex w-full gap-3 overflow-x-auto overscroll-x-contain pb-1",
  "scroll-smooth [scrollbar-width:thin]",
  "sm:gap-4",
);

export const HUB_HORIZONTAL_RAIL_SNAP = cn(
  HUB_HORIZONTAL_RAIL,
  "snap-x snap-mandatory",
);