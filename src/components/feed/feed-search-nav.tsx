"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";

import { postsSearchPath } from "@/lib/posts/search-routes";
import { cn } from "@/lib/utils";

type FeedSearchNavProps = {
  className?: string;
  placeholder?: string;
  /** Matches home aside vs top navbar styling */
  variant?: "aside" | "navbar";
};

export const FeedSearchNav = React.memo(function FeedSearchNav({
  className,
  placeholder = "Search people, spaces, posts…",
  variant = "aside",
}: FeedSearchNavProps) {
  return (
    <Link
      href={postsSearchPath()}
      className={cn("relative block w-full min-w-0", className)}
      aria-label="Search posts"
    >
      <Search
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-neutral-placeholder",
          variant === "navbar"
            ? "left-4 size-[18px]"
            : "left-3 size-4",
        )}
        strokeWidth={variant === "navbar" ? 1.75 : 2}
        aria-hidden
      />
      <span
        className={cn(
          "flex w-full items-center border border-neutral-border bg-neutral-white text-sm text-neutral-placeholder",
          variant === "navbar"
            ? "h-11 rounded-2xl pl-11 pr-4"
            : "h-11 rounded-full pl-10 pr-4",
        )}
      >
        {placeholder}
      </span>
    </Link>
  );
});