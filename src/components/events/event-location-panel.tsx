"use client";

import * as React from "react";
import { MapPin, MessageCircle, Phone } from "lucide-react";

import type { DangEvent } from "@/lib/events-data";
import { eventLocationLabel } from "@/lib/events/location-label";

export const EventLocationPanel = React.memo(function EventLocationPanel({
  event,
}: {
  event: DangEvent;
}) {
  const venue =
    event.location && event.location !== "—"
      ? event.location
      : eventLocationLabel(event);
  const mapsQuery = encodeURIComponent(venue);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  return (
    <>
      <h2 className="font-bold">Venue &amp; Location</h2>
      <a
        href={mapsHref}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 block overflow-hidden rounded-2xl border border-neutral-border bg-neutral-surface"
      >
        <div className="flex h-48 flex-col items-center justify-center gap-2 px-4 text-center transition-colors hover:bg-neutral-white">
          <MapPin className="size-10 text-primary-500" />
          <p className="text-sm font-semibold text-neutral-black">{venue}</p>
          <p className="text-xs text-primary-600">Open in Maps</p>
        </div>
      </a>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <ContactCard
          title="Organizer"
          name={event.organizer}
          contact={event.organizerContact}
        />
        <ContactCard
          title="Emergency"
          name="Event safety team"
          contact={event.emergencyContact}
        />
      </div>
    </>
  );
});

function ContactCard({
  title,
  name,
  contact,
}: {
  title: string;
  name: string;
  contact?: string;
}) {
  const tel = contact?.replace(/[^\d+]/g, "");
  const hasPhone = Boolean(tel && tel.length >= 6);

  return (
    <article className="rounded-2xl border border-neutral-border bg-neutral-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-secondary">
        {title}
      </p>
      <p className="mt-2 font-bold text-neutral-black">{name}</p>
      {contact ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {hasPhone ? (
            <a
              href={`tel:${tel}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-border px-3 py-1.5 text-xs font-medium hover:bg-neutral-surface"
            >
              <Phone className="size-3.5" />
              {contact}
            </a>
          ) : (
            <span className="text-xs text-neutral-secondary">{contact}</span>
          )}
          <button
            type="button"
            className="inline-flex size-8 items-center justify-center rounded-full border border-neutral-border text-neutral-secondary hover:bg-neutral-surface"
            aria-label={`Message ${title}`}
            disabled
          >
            <MessageCircle className="size-4" />
          </button>
        </div>
      ) : (
        <p className="mt-2 text-xs text-neutral-placeholder">Contact not provided</p>
      )}
    </article>
  );
}