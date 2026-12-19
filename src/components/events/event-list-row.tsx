"use client";

import * as React from "react";
import Link from "next/link";
import { Bookmark, Calendar, MapPin, User } from "lucide-react";

import {
  useSaveEventMutation,
  useUnsaveEventMutation,
} from "@/app/events/api-requests";
import { EventThumbnail } from "@/components/events/event-thumbnail";
import type { DangEvent } from "@/lib/events-data";
import { eventMapPinLabel } from "@/lib/events/location-label";
import { eventDetailPath } from "@/lib/events/normalize";
import { cn } from "@/lib/utils";

export const EventListRow = React.memo(function EventListRow({
  event,
}: {
  event: DangEvent;
}) {
  const seatsLeft = event.hasLimitedSeats
    ? event.seatsTotal - event.seatsTaken
    : 0;
  const seatTone =
    seatsLeft <= 10
      ? "bg-rose-500 text-white"
      : "bg-emerald-600 text-white";
  const saveEvent = useSaveEventMutation(event.id);
  const unsaveEvent = useUnsaveEventMutation(event.id);
  const saved = Boolean(event.isSaved);
  const savePending = saveEvent.isPending || unsaveEvent.isPending;

  async function toggleSave() {
    if (saved) await unsaveEvent.mutateAsync();
    else await saveEvent.mutateAsync();
  }

  return (
    <div className="flex gap-4 rounded-[20px] border border-neutral-border bg-neutral-white p-3">
      <Link
        href={eventDetailPath(event)}
        className="flex min-w-0 flex-1 gap-4 transition-colors hover:opacity-95"
      >
        <EventThumbnail
          eventId={event.id}
          imageUrl={event.imageUrl}
          className="h-24 w-28 shrink-0 rounded-2xl"
          sizes="112px"
        >
          {event.hasLimitedSeats && event.seatsLabel ? (
            <span
              className={cn(
                "absolute bottom-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-bold",
                seatTone,
              )}
            >
              {event.seatsLabel}
            </span>
          ) : null}
        </EventThumbnail>
        <div className="min-w-0 flex-1 self-center">
          <h3 className="truncate font-bold">{event.title}</h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-primary-600">
            <Calendar className="size-3.5 shrink-0" />
            <span className="truncate">
              {event.date} · {event.time}
            </span>
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-neutral-secondary">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{eventMapPinLabel(event)}</span>
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-neutral-secondary">
            <User className="size-3.5 shrink-0" />
            <span className="truncate">{event.organizer}</span>
          </p>
        </div>
      </Link>
      <button
        type="button"
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center self-center rounded-xl border border-neutral-border transition-colors",
          saved
            ? "border-primary-400 bg-primary-500 text-white"
            : "bg-neutral-white text-primary-500 hover:bg-neutral-surface",
        )}
        aria-label={saved ? "Unsave event" : "Save event"}
        aria-pressed={saved}
        disabled={savePending}
        onClick={() => void toggleSave()}
      >
        <Bookmark className={cn("size-4", saved && "fill-current")} />
      </button>
    </div>
  );
});