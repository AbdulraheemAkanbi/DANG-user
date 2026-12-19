"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

type HubSectionHeaderProps = {
  title: string;
  /** Hub-only See all / View all with chevron */
  showSeeAll?: boolean;
  seeAllLabel?: string;
  seeAllHref?: string;
  className?: string;
};

export const HubSectionHeader = React.memo(function HubSectionHeader({
  title,
  showSeeAll = true,
  seeAllLabel = "See all",
  seeAllHref,
  className,
}: HubSectionHeaderProps) {
  const seeAllClass =
    "inline-flex shrink-0 items-center gap-0.5 text-sm font-medium text-primary-500 transition-colors hover:text-primary-600";

  return (
    <div className={cn("mb-3 flex items-center justify-between gap-3", className)}>
      <h3 className="hub-section-title">{title}</h3>
      {showSeeAll ? (
        seeAllHref ? (
          <Link href={seeAllHref} className={seeAllClass}>
            {seeAllLabel}
            <ChevronRight className="size-4" strokeWidth={2} aria-hidden />
          </Link>
        ) : (
          <button type="button" className={seeAllClass}>
            {seeAllLabel}
            <ChevronRight className="size-4" strokeWidth={2} aria-hidden />
          </button>
        )
      ) : null}
    </div>
  );
});