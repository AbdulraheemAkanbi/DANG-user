"use client";

import * as React from "react";
import Image from "next/image";

import { MarketingThumbnail } from "@/components/ui/marketing-thumbnail";
import { cn } from "@/lib/utils";

type SpaceCoverPlaceholderProps = {
  /** Stable id — space uuid, etc. */
  seed: string;
  imageUrl?: string | null;
  className?: string;
  compact?: boolean;
};

export const SpaceCoverPlaceholder = React.memo(function SpaceCoverPlaceholder({
  seed,
  imageUrl,
  className,
  compact = false,
}: SpaceCoverPlaceholderProps) {
  const sizeClass = cn(
    "w-full",
    compact ? "h-full min-h-[100px]" : "h-[140px]",
    className,
  );

  if (imageUrl) {
    return (
      <div className={cn("relative overflow-hidden bg-neutral-surface", sizeClass)}>
        <Image
          src={imageUrl}
          alt=""
          fill
          className="object-cover"
          sizes={compact ? "140px" : "(max-width: 768px) 100vw, 400px"}
        />
      </div>
    );
  }

  return (
    <MarketingThumbnail
      seed={`space-${seed}`}
      className={sizeClass}
      sizes={compact ? "140px" : "(max-width: 768px) 100vw, 400px"}
    />
  );
});