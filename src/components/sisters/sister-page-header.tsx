"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { smartBackIconButtonClass } from "@/lib/navigation/smart-back";
import { cn } from "@/lib/utils";

type SisterPageHeaderProps = {
  title: string;
  subtitle?: string;
  backHref?: string;
  className?: string;
  trailing?: React.ReactNode;
};

export const SisterPageHeader = React.memo(function SisterPageHeader({
  title,
  subtitle,
  backHref,
  className,
  trailing,
}: SisterPageHeaderProps) {
  return (
    <header className={cn("pt-4 sm:pt-6", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          {backHref ? (
            <Link
              href={backHref}
              className={cn("mt-0.5", smartBackIconButtonClass)}
              aria-label="Go back"
            >
              <ChevronLeft className="size-5" strokeWidth={2} />
            </Link>
          ) : null}
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-neutral-black">{title}</h1>
            {subtitle ? (
              <p className="mt-1 text-sm text-neutral-secondary">{subtitle}</p>
            ) : null}
          </div>
        </div>
        {trailing}
      </div>
    </header>
  );
});