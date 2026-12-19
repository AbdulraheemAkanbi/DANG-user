"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";

import { cn } from "@/lib/utils";

type AsideSearchPeopleProps = {
  className?: string;
};

export const AsideSearchPeople = React.memo(function AsideSearchPeople({
  className,
}: AsideSearchPeopleProps) {
  return (
    <Link
      href="/sisters-near-you/search"
      className={cn("relative block w-full", className)}
    >
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-neutral-placeholder"
        strokeWidth={1.25}
        aria-hidden
      />
      <span
        className={cn(
          "flex h-11 w-full items-center rounded-full border border-neutral-border bg-neutral-white",
          "pl-10 pr-4 text-sm text-neutral-placeholder",
        )}
      >
        Search people
      </span>
    </Link>
  );
});