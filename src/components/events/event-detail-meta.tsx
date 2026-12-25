"use client";

import * as React from "react";
import {
  Calendar,
  Clock,
  Hourglass,
  MapPin,
  Ticket,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { EventSeatProgress } from "@/components/events/event-seat-progress";
import type { DangEvent } from "@/lib/events-data";
import { eventLocationLabel } from "@/lib/events/location-label";
import { cn } from "@/lib/utils";

function InfoTile({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-neutral-border bg-neutral-white px-2 py-2.5 sm:px-3 sm:py-3">
      <Icon className="mb-1.5 size-3.5 text-primary-500 sm:mb-2 sm:size-4" aria-hidden />
      <p className="text-[10px] text-neutral-secondary sm:text-xs">{label}</p>
      <p className="mt-0.5 text-xs font-semibold leading-snug text-neutral-black sm:text-sm">
        {value}
      </p>
    </div>
  );
}

/** Mobile / narrow: info grid + seats + tags above tabs (Figma event detail). */
export const EventDetailMetaBlock = React.memo(function EventDetailMetaBlock({
  event,
  className,
}: {
  event: DangEvent;
  className?: string;
}) {
  const locationValue = eventLocationLabel(event);

  const tiles: { icon: LucideIcon; label: string; value: string }[] = [
    { icon: Calendar, label: "Date", value: event.date },
    {
      icon: Clock,
      label: "Time",
      value: `${event.time}${event.endTime ? ` – ${event.endTime}` : ""}`,
    },
    { icon: Hourglass, label: "Duration", value: event.duration },
    ...(event.hasLimitedSeats
      ? [
          {
            icon: Users,
            label: "Capacity",
            value: `${event.seatsTotal} total`,
          },
        ]
      : []),
    { icon: MapPin, label: "Location", value: locationValue },
    { icon: Ticket, label: "Price", value: event.priceLabel },
  ];

  return (
    <section className={cn(className)}>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {tiles.map((t) => (
          <InfoTile key={t.label} {...t} />
        ))}
      </div>

      <EventSeatProgress event={event} variant="banner" />

      {event.categories.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {event.categories.map((cat) => (
            <span
              key={cat}
              className="rounded-full border border-neutral-border bg-neutral-white px-3 py-1 text-xs font-medium text-neutral-dark"
            >
              {cat}
            </span>
          ))}
        </div>
      ) : null}
    </section>
  );
});