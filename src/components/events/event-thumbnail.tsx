"use client";

import * as React from "react";
import Image from "next/image";

import { getEventImageSrc } from "@/lib/event-images";
import { cn } from "@/lib/utils";

type EventThumbnailProps = {
  eventId: string;
  imageUrl?: string | null;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  priority?: boolean;
  children?: React.ReactNode;
};

export const EventThumbnail = React.memo(function EventThumbnail({
  eventId,
  imageUrl,
  className,
  imageClassName,
  sizes = "160px",
  priority,
  children,
}: EventThumbnailProps) {
  return (
    <div className={cn("relative overflow-hidden bg-neutral-surface", className)}>
      <Image
        src={imageUrl || getEventImageSrc(eventId)}
        alt=""
        fill
        className={cn("object-cover", imageClassName)}
        sizes={sizes}
        priority={priority}
      />
      {children}
    </div>
  );
});