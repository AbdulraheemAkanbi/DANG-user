"use client";

import * as React from "react";
import Link from "next/link";
import { Globe } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

const DEFAULT_TITLE = "Nobody near you yet";
const DEFAULT_DESCRIPTION =
  "DANG is still growing in your city. Join a Space and meet people that way.";

type SistersEmptyGeoProps = {
  className?: string;
  compact?: boolean;
  title?: string;
  description?: string;
  /** Shown for the default geo empty; off for category-specific copy */
  showSpacesLink?: boolean;
};

export const SistersEmptyGeo = React.memo(function SistersEmptyGeo({
  className,
  compact,
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  showSpacesLink,
}: SistersEmptyGeoProps) {
  const isDefault =
    title === DEFAULT_TITLE && description === DEFAULT_DESCRIPTION;
  const link = showSpacesLink ?? isDefault;

  return (
    <div
      className={cn(
        "dang-surface w-full bg-neutral-white",
        !compact && "min-h-[280px]",
        className,
      )}
    >
      <EmptyState
        compact={compact}
        className={cn(
          compact ? "py-8" : "mx-auto max-w-md px-6 py-12 sm:px-10 sm:py-14",
        )}
        icon={Globe}
        title={title}
        description={description}
        actions={
          link ? (
            <Button
              asChild
              variant="outline"
              className="h-10 rounded-full border-neutral-border bg-neutral-white px-6 font-bold text-neutral-black hover:bg-neutral-surface"
            >
              <Link href="/spaces">Browse Spaces instead</Link>
            </Button>
          ) : undefined
        }
      />
    </div>
  );
});