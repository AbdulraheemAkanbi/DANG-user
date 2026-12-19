"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Bookmark, Calendar, MapPin, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  useSaveEventMutation,
  useUnsaveEventMutation,
} from "@/app/events/api-requests";
import type { DangEvent } from "@/lib/events-data";
import { eventDetailPath, eventReservePath } from "@/lib/events/normalize";
import { getEventImageSrc } from "@/lib/event-images";
import { eventMapPinLabel } from "@/lib/events/location-label";
import { cn } from "@/lib/utils";

export const EventCard = React.memo(function EventCard({
  event,
  variant = "grid",
}: {
  event: DangEvent;
  variant?: "grid" | "saved";
}) {
  const seatsLeft = event.hasLimitedSeats
    ? event.seatsTotal - event.seatsTaken
    : 0;
  const seatTone =
    seatsLeft <= 10
      ? "bg-rose-500 text-white"
      : "bg-emerald-600 text-white";
  const imageSrc = event.imageUrl || getEventImageSrc(event.id);
  const detailHref = eventDetailPath(event);
  const reserveHref = eventReservePath(event);
  const saveEvent = useSaveEventMutation(event.id);
  const unsaveEvent = useUnsaveEventMutation(event.id);
  const saved = Boolean(event.isSaved) || variant === "saved";

  async function toggleSave() {
    if (saved) await unsaveEvent.mutateAsync();
    else await saveEvent.mutateAsync();
  }

  if (variant === "saved") {
    return (
      <article className="flex h-full flex-col overflow-hidden rounded-[20px] border border-neutral-border bg-neutral-white">
        <div className="relative h-[190px] w-full shrink-0">
          <Image
            src={imageSrc}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 360px"
          />
          <CategoryPills categories={event.categories} />
          {event.hasLimitedSeats && event.seatsLabel ? (
            <SeatsBadge label={event.seatsLabel} className={seatTone} />
          ) : null}
          <BookmarkButton
            saved
            aria-label="Saved"
            onClick={() => void toggleSave()}
          />
        </div>
        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-bold leading-snug">{event.title}</h3>
          <MetaRow event={event} />
          <footer className="mt-auto flex items-center justify-between pt-3">
            <span
              className={
                event.isFree ? "text-sm font-semibold text-emerald-600" : "font-bold"
              }
            >
              {event.priceLabel}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                className="text-xs font-semibold text-rose-600"
                onClick={() => void toggleSave()}
              >
                Remove
              </button>
              <Button variant="brand" size="sm" className="rounded-full" asChild>
                <Link href={reserveHref}>RSVP</Link>
              </Button>
            </div>
          </footer>
        </div>
      </article>
    );
  }

  return (
    <article className="overflow-hidden rounded-[20px] border border-neutral-border bg-neutral-white">
      <div className="relative h-[190px] w-full">
        <Link href={detailHref} className="absolute inset-0 z-0 block">
          <Image
            src={imageSrc}
            alt=""
            fill
            className="object-cover transition-opacity hover:opacity-95"
            sizes="(max-width: 768px) 100vw, 360px"
          />
        </Link>
        <CategoryPills categories={event.categories} />
        {event.hasLimitedSeats && event.seatsLabel ? (
          <SeatsBadge label={event.seatsLabel} className={seatTone} />
        ) : null}
        <BookmarkButton
          saved={event.isSaved}
          aria-label="Save event"
          onClick={() => void toggleSave()}
        />
      </div>
      <div className="p-4">
        <Link href={detailHref} className="block hover:underline">
          <h3 className="font-bold leading-snug text-neutral-black">{event.title}</h3>
        </Link>
        <MetaRow event={event} />
        <footer className="mt-3 flex items-center justify-between gap-2">
          <span
            className={
              event.isFree ? "text-sm font-semibold text-emerald-600" : "font-bold"
            }
          >
            {event.priceLabel}
          </span>
          <Button variant="brand" size="sm" className="shrink-0 rounded-full" asChild>
            <Link href={reserveHref}>RSVP</Link>
          </Button>
        </footer>
      </div>
    </article>
  );
});

function CategoryPills({ categories }: { categories: DangEvent["categories"] }) {
  return (
    <div className="absolute left-3 top-3 z-10 flex max-w-[calc(100%-3.5rem)] flex-wrap gap-1.5">
      {categories.slice(0, 2).map((c) => (
        <span
          key={c}
          className={cn(
            "rounded-full px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm",
            categoryPillClass(c)
          )}
        >
          {c}
        </span>
      ))}
    </div>
  );
}

function SeatsBadge({ label, className }: { label: string; className: string }) {
  return (
    <span
      className={cn(
        "absolute bottom-3 left-3 z-10 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm",
        className
      )}
    >
      {label}
    </span>
  );
}

function BookmarkButton({
  saved,
  onClick,
  "aria-label": ariaLabel,
}: {
  saved?: boolean;
  onClick?: () => void;
  "aria-label": string;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick?.();
      }}
      className={cn(
        "absolute right-3 top-3 z-10 inline-flex size-9 items-center justify-center rounded-full text-white shadow-sm backdrop-blur-sm",
        saved ? "bg-primary-500" : "bg-black/45 hover:bg-black/55"
      )}
      aria-label={ariaLabel}
    >
      <Bookmark className={cn("size-4", saved && "fill-current")} />
    </button>
  );
}

function categoryPillClass(category: string): string {
  switch (category) {
    case "Finance":
      return "bg-slate-800/90";
    case "Motherhood":
      return "bg-neutral-black/75";
    case "Virtual":
      return "bg-violet-700/90";
    case "Career":
      return "bg-indigo-700/90";
    case "Wellness":
      return "bg-teal-700/90";
    case "Business":
      return "bg-amber-800/90";
    case "Networking":
      return "bg-sky-800/90";
    default:
      return "bg-black/70";
  }
}

const MetaRow = React.memo(function MetaRow({ event }: { event: DangEvent }) {
  return (
    <ul className="mt-2 space-y-1 text-xs text-neutral-secondary">
      <li className="flex items-center gap-1.5">
        <Calendar className="size-3.5 shrink-0 text-primary-500" />
        {event.date} · {event.time}
      </li>
      <li className="flex items-center gap-1.5">
        <MapPin className="size-3.5 shrink-0" />
        {eventMapPinLabel(event)}
      </li>
      <li className="flex items-center gap-1.5">
        <User className="size-3.5 shrink-0" />
        {event.organizer}
      </li>
    </ul>
  );
});