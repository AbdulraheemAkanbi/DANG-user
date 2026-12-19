"use client";

import * as React from "react";
import Image from "next/image";

import { getMarketingImageSrc } from "@/lib/marketing-images";
import { cn } from "@/lib/utils";

export const MarketingThumbnail = React.memo(function MarketingThumbnail({
  seed,
  className,
  sizes = "160px",
  priority,
}: {
  seed: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-neutral-surface", className)}>
      <Image
        src={getMarketingImageSrc(seed)}
        alt=""
        fill
        className="object-cover"
        sizes={sizes}
        priority={priority}
      />
    </div>
  );
});