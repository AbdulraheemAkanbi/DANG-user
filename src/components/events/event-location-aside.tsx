"use client";

import * as React from "react";
import { Building2, Download, MapPin, Navigation } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { DangEvent } from "@/lib/events-data";
import type { EventTicketView } from "@/lib/events/normalize";
import { eventLocationLabel } from "@/lib/events/location-label";

export const EventLocationAside = React.memo(function EventLocationAside({
  event,
  ticket,
  ticketLoading,
}: {
  event: DangEvent;
  ticket: EventTicketView | null | undefined;
  ticketLoading?: boolean;
}) {
  const address =
    event.location && event.location !== "—"
      ? event.location
      : eventLocationLabel(event);
  const ticketRef = ticket?.reference ?? event.userTicketId ?? "—";

  return (
    <div className="flex flex-col gap-4">
      <aside className="rounded-[20px] border border-neutral-border bg-neutral-white p-5 text-center">
        <h2 className="font-bold text-neutral-black">Check-In QR Code</h2>
        <p className="mt-1 text-xs text-neutral-secondary">
          Show this at the entrance
        </p>
        {ticket?.qrCodeUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={ticket.qrCodeUrl}
            alt="Check-in QR code"
            className="mx-auto mt-4 size-40 rounded-xl border border-neutral-border object-contain p-2"
          />
        ) : (
          <div className="mx-auto mt-4 grid size-40 place-items-center rounded-xl border border-dashed border-neutral-border bg-neutral-surface text-xs text-neutral-placeholder">
            {ticketLoading
              ? "Loading ticket…"
              : event.userTicketId
                ? "Loading QR…"
                : "RSVP to get your QR"}
          </div>
        )}
        <p className="mt-3 text-xs text-neutral-secondary">
          Ticket ID: <span className="font-semibold text-neutral-black">{ticketRef}</span>
        </p>
        {event.userTicketId ? (
          ticket?.qrCodeUrl ? (
            <Button variant="outline" className="mt-4 w-full rounded-full" asChild>
              <a
                href={ticket.qrCodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
              >
                <Download className="size-4" />
                Download Ticket
              </a>
            </Button>
          ) : (
            <Button
              variant="outline"
              className="mt-4 w-full rounded-full"
              disabled={ticketLoading}
              type="button"
            >
              <Download className="size-4" />
              Download Ticket
            </Button>
          )
        ) : null}
      </aside>

      <aside className="rounded-[20px] border border-neutral-border bg-neutral-white p-5">
        <h2 className="font-bold text-neutral-black">Directions</h2>
        <ul className="mt-4 space-y-4">
          <DirectionRow icon={MapPin} label={address} />
          {event.transitInfo ? (
            <DirectionRow icon={Navigation} label={event.transitInfo} />
          ) : null}
          {event.parkingInfo ? (
            <DirectionRow icon={Building2} label={event.parkingInfo} />
          ) : null}
        </ul>
      </aside>
    </div>
  );
});

function DirectionRow({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <li className="flex gap-3 text-sm">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 pt-1.5 font-medium leading-snug text-neutral-black">
        {label}
      </span>
    </li>
  );
}