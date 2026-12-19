"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

import { useEventsCalendarQuery } from "@/app/events/api-requests";
import { EventThumbnail } from "@/components/events/event-thumbnail";
import type { CalendarMarker } from "@/lib/events/normalize";
import { eventDetailPath } from "@/lib/events/normalize";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

const LEGEND = [
  { key: "registered", label: "Registered", color: "bg-primary-500" },
  { key: "available", label: "Available", color: "bg-orange-400" },
  { key: "full", label: "Full", color: "bg-rose-400" },
  { key: "past", label: "Past", color: "bg-neutral-300" },
] as const;

function monthLabel(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("en-NG", {
    month: "long",
    year: "numeric",
  }).format(new Date(y, (m ?? 1) - 1, 1));
}

function daysInMonth(month: string): number {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m ?? 1, 0).getDate();
}

function formatStartsAtTime(startsAt: string): string {
  if (!startsAt) return "—";
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-NG", {
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, (m ?? 1) - 1 + delta, 1);
  const yy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${yy}-${mm}`;
}

export function EventsCalendarView() {
  const [month, setMonth] = React.useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const [selectedDay, setSelectedDay] = React.useState(() => new Date().getDate());

  const calendarQuery = useEventsCalendarQuery(month);
  const markers = calendarQuery.data?.markers ?? {};
  const entries = calendarQuery.data?.entries ?? [];
  const days = daysInMonth(month);
  const dayKey = `${month}-${String(selectedDay).padStart(2, "0")}`;

  const dayEvents = entries.filter((e) => e.date === dayKey);

  return (
    <div className="px-1 pb-10 pt-2">
      <div className="flex items-center gap-3">
        <Link
          href="/events"
          className="inline-flex size-10 items-center justify-center rounded-full border border-neutral-border"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Event Calendar</h1>
          <p className="text-sm text-neutral-secondary">
            See what&apos;s happening and plan your month.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <article className="rounded-[20px] border border-neutral-border bg-neutral-white p-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setMonth((m) => shiftMonth(m, -1))}
            >
              <ChevronLeft className="size-5" />
            </button>
            <span className="font-bold">{monthLabel(month)}</span>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setMonth((m) => shiftMonth(m, 1))}
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-2 text-center text-xs text-neutral-secondary">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-7 gap-2">
            {Array.from({ length: days }, (_, i) => i + 1).map((d) => {
              const key = `${month}-${String(d).padStart(2, "0")}`;
              const marker = markers[key] as CalendarMarker | undefined;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDay(d)}
                  className={cn(
                    "mx-auto flex size-10 items-center justify-center rounded-full text-sm",
                    d === selectedDay && "bg-primary-500 font-bold text-white",
                    marker === "registered"
                      && d !== selectedDay
                      && "bg-primary-100 text-primary-700",
                    marker === "available"
                      && d !== selectedDay
                      && "bg-orange-100 text-orange-800",
                    marker === "full"
                      && d !== selectedDay
                      && "bg-rose-100 text-rose-700",
                    marker === "past" && "text-neutral-muted",
                  )}
                >
                  {d}
                </button>
              );
            })}
          </div>
          <ul className="mt-6 flex flex-wrap gap-4 text-xs">
            {LEGEND.map((l) => (
              <li key={l.key} className="flex items-center gap-1.5">
                <span className={cn("size-2 rounded-full", l.color)} />
                {l.label}
              </li>
            ))}
          </ul>
        </article>

        <aside className="rounded-[20px] border border-neutral-border bg-neutral-white p-5">
          <h2 className="font-bold">
            Events on {monthLabel(month).split(" ")[0]} {selectedDay}
          </h2>
          <ul className="mt-4 space-y-3">
            {dayEvents.length === 0 ? (
              <li>
                <EmptyState
                  compact
                  icon={CalendarDays}
                  title="No events this day"
                  description="Pick another date or browse Discover for upcoming gatherings."
                  className="border-0 shadow-none"
                />
              </li>
            ) : (
              dayEvents.slice(0, 4).map((e) => (
                <li key={e.id}>
                  <Link
                    href={eventDetailPath(e)}
                    className="flex gap-3 rounded-xl border border-neutral-border p-3 hover:bg-neutral-surface"
                  >
                    <EventThumbnail
                      eventId={e.id}
                      className="h-14 w-14 shrink-0 rounded-lg"
                      sizes="56px"
                    />
                    <span className="min-w-0">
                      <p className="text-sm font-semibold">{e.title}</p>
                      <p className="text-xs text-neutral-secondary">
                        {formatStartsAtTime(e.startsAt)}
                        {e.status ? ` · ${e.status}` : ""}
                      </p>
                    </span>
                  </Link>
                </li>
              ))
            )}
          </ul>
          <p className="mt-4 rounded-xl bg-primary-50 px-3 py-2 text-xs text-primary-800">
            ℹ Registered events sync to your calendar automatically.
          </p>
        </aside>
      </div>
    </div>
  );
}