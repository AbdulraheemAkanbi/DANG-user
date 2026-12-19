"use client";

import * as React from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Hourglass,
  MapPin,
  Ticket,
  Users,
} from "lucide-react";

import {
  useJoinWaitlistMutation,
  useLeaveWaitlistMutation,
} from "@/app/events/api-requests";
import { EventSeatProgress } from "@/components/events/event-seat-progress";
import { Button } from "@/components/ui/button";
import type { DangEvent } from "@/lib/events-data";
import { eventLocationLabel } from "@/lib/events/location-label";
import { eventReservePath } from "@/lib/events/normalize";
import { handleApiError } from "@/lib/api-error";

export const EventInfoAside = React.memo(function EventInfoAside({
  event,
  showRsvp = true,
  onWaitlist = false,
}: {
  event: DangEvent;
  showRsvp?: boolean;
  onWaitlist?: boolean;
}) {
  const joinWaitlist = useJoinWaitlistMutation(event.id);
  const leaveWaitlist = useLeaveWaitlistMutation(event.id);

  const registered = Boolean(event.userTicketId);
  const showConfirmationNote = showRsvp && !registered;
  const showRsvpCta = showRsvp && !registered;

  async function handleWaitlist() {
    try {
      if (onWaitlist) await leaveWaitlist.mutateAsync();
      else await joinWaitlist.mutateAsync();
    } catch (err) {
      handleApiError(err, { fallback: "Could not update waitlist." });
    }
  }

  const locationValue = eventLocationLabel(event);

  const rows = [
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
    <aside className="rounded-[20px] border border-neutral-border bg-neutral-white p-5">
      <h2 className="font-bold text-neutral-black">Event Info</h2>
      <ul className="mt-4 space-y-3">
        {rows.map(({ icon: Icon, label, value }) => (
          <li key={label} className="flex items-start gap-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <Icon className="size-4" />
            </span>
            <span className="min-w-0 text-sm">
              <span className="block text-neutral-secondary">{label}</span>
              <span className="font-semibold text-neutral-black">{value}</span>
            </span>
          </li>
        ))}
      </ul>
      <EventSeatProgress event={event} />

      {showRsvpCta ? (
        event.isFull ? (
          <Button
            type="button"
            variant="brand"
            className="mt-5 w-full rounded-md"
            disabled={joinWaitlist.isPending || leaveWaitlist.isPending}
            onClick={() => void handleWaitlist()}
          >
            {onWaitlist ? "Leave waitlist" : "Join waitlist"}
          </Button>
        ) : (
          <Button variant="brand" className="mt-5 w-full rounded-md" asChild>
            <Link href={eventReservePath(event)}>RSVP Now</Link>
          </Button>
        )
      ) : null}

      {showConfirmationNote ? (
        <p className="mt-3 flex gap-2 rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-primary-800">
          <span aria-hidden>ℹ</span>
          A confirmation email with event details will be sent to you.
        </p>
      ) : null}
    </aside>
  );
});