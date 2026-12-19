"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

type SistersSectionHeaderProps = {
  title: string;
  seeAllHref?: string;
  className?: string;
};

export const SistersSectionHeader = React.memo(function SistersSectionHeader({
  title,
  seeAllHref,
  className,
}: SistersSectionHeaderProps) {
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-3", className)}>
      <h3 className="hub-section-title">{title}</h3>
      {seeAllHref ? (
        <Link
          href={seeAllHref}
          className="inline-flex shrink-0 items-center gap-0.5 text-sm font-medium text-primary-500 transition-colors hover:text-primary-600"
        >
          See all
          <ChevronRight className="size-4" strokeWidth={2} aria-hidden />
        </Link>
      ) : null}
    </div>
  );
});