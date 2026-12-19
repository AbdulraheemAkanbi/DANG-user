"use client";

import * as React from "react";
import Image from "next/image";
import { Users } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import type { DangEvent } from "@/lib/events-data";
import { getEventImageSrc } from "@/lib/event-images";
import { cn } from "@/lib/utils";

const GOING_AVATARS = [
  { initials: "A", color: "#C4A484" },
  { initials: "T", color: "#817CE6" },
  { initials: "K", color: "#EB7B5E" },
  { initials: "F", color: "#5BB5E8" },
] as const;

export const EventDetailHero = React.memo(function EventDetailHero({
  event,
  className,
}: {
  event: DangEvent;
  className?: string;
}) {
  const imageSrc = event.imageUrl || getEventImageSrc(event.id);
  const primaryCategory = event.categories[0];
  const formatLabel = event.format === "in_person" ? "In-person" : "Virtual";
  const showAttendance =
    event.hasLimitedSeats && event.seatsTaken > 0;
  const goingLabel = `${event.seatsTaken}+ going`;

  return (
    <div
      className={cn(
        "relative h-[240px] overflow-hidden rounded-[24px]",
        className
      )}
    >
      <Image
        src={imageSrc}
        alt=""
        fill
        className="object-cover"
        sizes="(max-width: 1280px) 100vw, 720px"
        priority
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
        aria-hidden
      />

      <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
        {primaryCategory ? (
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold text-white",
              categoryPillClass(primaryCategory)
            )}
          >
            {primaryCategory}
          </span>
        ) : null}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-500 px-3 py-1 text-xs font-semibold text-white">
          <Users className="size-3.5" />
          {formatLabel}
        </span>
      </div>

      {showAttendance ? (
        <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-black/40 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
          <span className="flex items-center">
            {GOING_AVATARS.map((a, i) => (
              <Avatar
                key={a.initials}
                initials={a.initials}
                color={a.color}
                size="sm"
                className={cn(
                  "size-7 text-[10px] ring-2 ring-neutral-black/20",
                  i > 0 && "-ml-2",
                )}
              />
            ))}
          </span>
          {goingLabel}
        </div>
      ) : null}
    </div>
  );
});

function categoryPillClass(category: string): string {
  switch (category) {
    case "Finance":
      return "bg-neutral-black/75";
    case "Motherhood":
      return "bg-neutral-black/75";
    case "Virtual":
      return "bg-violet-700/90";
    case "Career":
      return "bg-indigo-700/90";
    default:
      return "bg-black/70";
  }
}