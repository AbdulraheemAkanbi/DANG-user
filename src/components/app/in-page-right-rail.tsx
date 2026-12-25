"use client";

import * as React from "react";

import { RightRailScrollSlot } from "@/components/app/right-rail-scroll-slot";
import { cn } from "@/lib/utils";

/** Right column inside page layouts (spaces, community) — same scroll sync as feed rail. */
export function InPageRightRail({
  children,
  className,
  shellGutter = true,
}: {
  children: React.ReactNode;
  className?: string;
  /** Match shell gutter top inset for scroll math (default on for spaces/community). */
  shellGutter?: boolean;
}) {
  return (
    <RightRailScrollSlot
      shellGutter={shellGutter}
      scrollSync
      className={cn("hidden min-[1001px]:block", className)}
    >
      {children}
    </RightRailScrollSlot>
  );
}