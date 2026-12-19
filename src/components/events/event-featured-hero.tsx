"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Bookmark, Calendar, ChevronRight, MapPin, Share2, Users } from "lucide-react";

import {
  useSaveEventMutation,
  useUnsaveEventMutation,
} from "@/app/events/api-requests";
import { Button } from "@/components/ui/button";
import type { DangEvent } from "@/lib/events-data";
import { cn } from "@/lib/utils";
import { eventMapPinLabel } from "@/lib/events/location-label";
import { eventDetailPath } from "@/lib/events/normalize";
import { ShareSheet } from "@/components/share/share-sheet";
import { getEventImageSrc } from "@/lib/event-images";

export const EventFeaturedHero = React.memo(function EventFeaturedHero({
  event,
}: {
  event: DangEvent;
}) {
  const [shareOpen, setShareOpen] = React.useState(false);
  const saveEvent = useSaveEventMutation(event.id);
  const unsaveEvent = useUnsaveEventMutation(event.id);
  const saved = Boolean(event.isSaved);
  const detailPath = eventDetailPath(event);
  const src = event.imageUrl || getEventImageSrc(event.id);
  const formatLabel = event.format === "in_person" ? "In-person" : "Virtual";
  const locationLabel = eventMapPinLabel(event);

  return (
    <article className="relative mt-6 h-[280px] overflow-hidden rounded-[24px] border border-neutral-border shadow-sm">
      <Image
        src={src}
        alt=""
        fill
        className="object-cover"
        sizes="(max-width: 1200px) 100vw, 900px"
        priority
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15"
        aria-hidden
      />

      <div className="relative flex h-full flex-col justify-between p-6">
        <div className="flex items-start justify-between gap-4">
          <span className="rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
            Featured
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm hover:bg-black/55"
              aria-label="Share"
              onClick={() => setShareOpen(true)}
            >
              <Share2 className="size-4" />
            </button>
            <button
              type="button"
              className={cn(
                "inline-flex size-10 items-center justify-center rounded-full text-white shadow-sm backdrop-blur-sm",
                saved
                  ? "bg-primary-500 hover:bg-primary-600"
                  : "bg-black/40 hover:bg-black/55",
              )}
              aria-label={saved ? "Unsave event" : "Save event"}
              aria-pressed={saved}
              onClick={() => {
                if (saved) void unsaveEvent.mutateAsync();
                else void saveEvent.mutateAsync();
              }}
            >
              <Bookmark className={cn("size-4", saved && "fill-current")} />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 max-w-2xl">
            <h2 className="text-2xl font-bold leading-tight text-white sm:text-[28px] sm:leading-snug">
              {event.title}
            </h2>
            <ul className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/90">
              <li className="flex items-center gap-1.5">
                <Calendar className="size-4 shrink-0" />
                {event.date}
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="size-4 shrink-0" />
                {locationLabel}
              </li>
              <li className="flex items-center gap-1.5">
                <Users className="size-4 shrink-0" />
                {formatLabel}
              </li>
            </ul>
          </div>
          <Button variant="brand" className="shrink-0 rounded-full px-6" asChild>
            <Link href={eventDetailPath(event)}>View Event <ChevronRight /></Link>
          </Button>
        </div>
      </div>

      <ShareSheet
        open={shareOpen}
        onOpenChange={setShareOpen}
        title={event.title}
        sharePath={detailPath}
        description={`Join me at ${event.title} on Dang!`}
        sheetTitle="Share Event"
      />
    </article>
  );
});