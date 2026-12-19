"use client";

import * as React from "react";
import Link from "next/link";
import { Calendar, Clock, Play, Ticket, X } from "lucide-react";

import { EventThumbnail } from "@/components/events/event-thumbnail";
import { useEventsUi } from "@/components/events/events-context";
import { Button } from "@/components/ui/button";
import type { DangEvent, MyEventRegistration } from "@/lib/events-data";

export const EventMyRow = React.memo(function EventMyRow({
  event,
  reg,
}: {
  event: DangEvent;
  reg: MyEventRegistration;
}) {
  const { setCancelModalOpen, setCancelTarget } = useEventsUi();
  const completed = reg.status === "completed";

  return (
    <article className="flex gap-4 rounded-[20px] border border-neutral-border bg-neutral-white p-4">
      <EventThumbnail
        eventId={event.id}
        imageUrl={event.imageUrl}
        className="h-20 w-20 shrink-0 rounded-2xl"
        sizes="80px"
      >
        {!completed ? (
          <span className="absolute bottom-1 left-1 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
            ✓ Registered
          </span>
        ) : (
          <span className="absolute bottom-1 left-1 rounded-full bg-orange-100 px-1.5 py-0.5 text-[9px] font-bold text-orange-800">
            SESSION ENDED
          </span>
        )}
      </EventThumbnail>
      <div className="min-w-0 flex-1">
        <h3 className="font-bold">{event.title}</h3>
        <p className="mt-1 flex items-center gap-1 text-xs text-neutral-secondary">
          <Calendar className="size-3.5" />
          {event.date} · {event.time}
        </p>
        <p className="text-xs text-neutral-secondary">
          {completed ? `Hosted by ${event.host}` : event.priceLabel}
        </p>
        {completed && reg.hasRecording ? (
          <p className="mt-2 flex items-center gap-1 text-xs text-neutral-secondary">
            <span className="flex -space-x-1">
              {[1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="inline-block size-5 rounded-full bg-neutral-border ring-2 ring-white"
                />
              ))}
            </span>
            24 members attended
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-col items-end justify-between gap-2">
        {!completed ? (
          <>
            <div className="flex gap-1">
              <Button variant="brand" size="sm" className="rounded-full" asChild>
                <Link href={`/events/${event.id}?tab=location`}>
                  <Ticket className="size-3.5" />
                  View Ticket
                </Link>
              </Button>
              <button
                type="button"
                onClick={() => {
                  if (!reg.ticketId) return;
                  setCancelTarget({ ticketId: reg.ticketId, event });
                  setCancelModalOpen(true);
                }}
                disabled={!reg.ticketId}
                className="inline-flex size-9 items-center justify-center rounded-full bg-rose-50 text-rose-600 disabled:opacity-40"
                aria-label="Cancel RSVP"
              >
                <X className="size-4" />
              </button>
            </div>
            {reg.daysRemaining !== undefined ? (
              <p className="flex items-center gap-1 text-xs text-emerald-600">
                <Clock className="size-3.5" />
                {reg.daysRemaining} days remaining
              </p>
            ) : null}
          </>
        ) : (
          <Button variant="outline" size="sm" className="rounded-full text-primary-600">
            <Play className="size-3.5" />
            Watch Recording
          </Button>
        )}
      </div>
    </article>
  );
});