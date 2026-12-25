"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  Calendar,
  CalendarClock,
  ChevronLeft,
  Mic2,
  Share2,
  Ticket,
  Video,
} from "lucide-react";

import { EventDetailHero } from "@/components/events/event-detail-hero";
import { EventDetailMetaBlock } from "@/components/events/event-detail-meta";
import { EventDetailMobileRsvpBar } from "@/components/events/event-detail-mobile-rsvp-bar";
import { EventFaqAccordion } from "@/components/events/event-faq-accordion";
import { EventInfoAside } from "@/components/events/event-info-aside";
import { EventLocationAside } from "@/components/events/event-location-aside";
import { EventLocationPanel } from "@/components/events/event-location-panel";
import { EventVirtualTicketAside } from "@/components/events/event-virtual-ticket-aside";
import { EventRequirementsList } from "@/components/events/event-requirements-list";
import {
  useEventDetailQuery,
  useEventTicketQuery,
  useSaveEventMutation,
  useUnsaveEventMutation,
} from "@/app/events/api-requests";
import { ShareSheet } from "@/components/share/share-sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  eventIsVirtual,
  eventLocationLabel,
} from "@/lib/events/location-label";
import { getAvatarImageSrc } from "@/lib/marketing-images";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  parseDetailTab,
  type EventDetailTab,
} from "@/lib/events-data";
import { eventDetailPath } from "@/lib/events/normalize";
import { eventLivePath } from "@/lib/live-session/paths";
import {
  eventDetailMainMetaOnly,
  eventDetailSideAside,
  eventDetailSideLayout,
} from "@/lib/layout-breakpoints";
import { cn } from "@/lib/utils";

const TABS: { id: EventDetailTab; label: string }[] = [
  { id: "about", label: "About" },
  { id: "agenda", label: "Agenda" },
  { id: "speakers", label: "Speakers" },
  { id: "requirements", label: "Requirements" },
  { id: "faqs", label: "FAQs" },
  { id: "location", label: "Location" },
];

export function EventDetailView({ eventId }: { eventId: string }) {
  const searchParams = useSearchParams();
  const tab = parseDetailTab(searchParams.get("tab"));
  const [shareOpen, setShareOpen] = React.useState(false);
  const detailQuery = useEventDetailQuery(eventId);
  const saveEvent = useSaveEventMutation(eventId);
  const unsaveEvent = useUnsaveEventMutation(eventId);

  const bundle = detailQuery.data;
  const event = bundle?.event;
  const agenda = bundle?.agenda ?? [];
  const speakers = bundle?.speakers ?? [];
  const requirements = bundle?.requirements ?? [];
  const faqs = bundle?.faqs ?? [];

  const isRegisteredEarly = Boolean(event?.userTicketId);
  const inPersonEarly =
    Boolean(event) && !eventIsVirtual(event!);
  const ticketQuery = useEventTicketQuery(
    isRegisteredEarly && inPersonEarly ? event!.userTicketId! : null,
  );
  const ticket = ticketQuery.data;

  if (detailQuery.isPending) {
    return (
      <div className="mt-6 h-64 animate-pulse rounded-2xl bg-neutral-surface" />
    );
  }

  if (detailQuery.isError || !event) {
    return (
      <EmptyState
        className="mx-4 mt-6"
        icon={Ticket}
        title="Could not load this event"
        description={getApiErrorMessage(
          detailQuery.error,
          "It may have been removed or you may need to sign in again.",
        )}
        iconClassName="text-error"
        iconWrapClassName="bg-secondary-50"
        actions={
          <Link
            href="/events"
            className="inline-flex rounded-full bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to events
          </Link>
        }
      />
    );
  }

  const basePath = eventDetailPath(event);
  const isRegistered = Boolean(event.userTicketId);
  const inPerson = !eventIsVirtual(event);
  const showInPersonTicketAside = isRegistered && inPerson;
  const showVirtualTicketAside = isRegistered && !inPerson;

  const showMobileRsvpBar = !isRegistered;

  return (
    <div
      className={cn(
        "w-full pb-10 pt-2",
        showMobileRsvpBar &&
          "max-[700px]:pb-[calc(0.625rem+3rem+0.5rem)] max-[520px]:pb-11",
      )}
    >
      <header className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Link
            href="/events"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border text-neutral-black hover:bg-neutral-surface"
            aria-label="Back to events"
          >
            <ChevronLeft className="size-5" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl font-bold leading-snug text-neutral-black sm:text-2xl">
              {event.title}
            </h1>
            <p className="mt-0.5 text-sm text-neutral-secondary">
              Hosted by{" "}
              <Link
                href={`/profile/${event.hostHandle}`}
                className="font-medium text-primary-600 hover:underline"
              >
                {event.host}
              </Link>
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2" aria-label="Event actions">
          <IconBtn
            icon={Bookmark}
            label={event.isSaved ? "Unsave event" : "Save event"}
            active={Boolean(event.isSaved)}
            onClick={() => {
              if (event.isSaved) void unsaveEvent.mutateAsync();
              else void saveEvent.mutateAsync();
            }}
          />
          <IconBtn
            icon={Share2}
            label="Share"
            onClick={() => setShareOpen(true)}
          />
        </div>
      </header>

      <ShareSheet
        open={shareOpen}
        onOpenChange={setShareOpen}
        title={event.title}
        sharePath={basePath}
        description={`Join me at ${event.title} on Dang!`}
        sheetTitle="Share Event"
      />

      <div className={cn("mt-5", eventDetailSideLayout)}>
        <div className="min-w-0 flex-1">
          <EventDetailHero event={event} />

          <EventDetailMetaBlock
            event={event}
            className={cn("mt-5", eventDetailMainMetaOnly)}
          />

          {(showInPersonTicketAside || showVirtualTicketAside) ? (
            <div className={cn("mt-5", eventDetailMainMetaOnly)}>
              {showInPersonTicketAside ? (
                <EventLocationAside
                  event={event}
                  ticket={ticket}
                  ticketLoading={ticketQuery.isPending}
                />
              ) : (
                <EventVirtualTicketAside event={event} />
              )}
            </div>
          ) : null}

          <nav
            className="mt-6 flex gap-4 overflow-x-auto border-b border-neutral-border [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[701px]:gap-6"
            aria-label="Event sections"
          >
        {TABS.map((t) => {
          const active = tab === t.id;
          const href =
            t.id === "about" ? basePath : `${basePath}?tab=${t.id}`;
          return (
            <Link
              key={t.id}
              href={href}
              className={cn(
                "relative shrink-0 pb-3 text-sm font-medium whitespace-nowrap",
                active ? "font-bold text-primary-600" : "text-neutral-secondary"
              )}
            >
              {t.label}
              {active ? (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary-500" />
              ) : null}
            </Link>
          );
        })}
          </nav>

          <div className="mt-6 rounded-[20px] border border-neutral-border bg-neutral-white p-5 sm:p-6">
        {tab === "about" ? (
          <>
            <h2 className="font-bold text-neutral-black">About the Event</h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-secondary">
              {event.description}
            </p>
            {event.highlights.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {event.highlights.map((h) => (
                  <li key={h} className="flex gap-2 text-sm">
                    <span className="text-primary-500">✓</span>
                    {h}
                  </li>
                ))}
              </ul>
            ) : null}
            {event.learnings.length > 0 ? (
              <>
                <h3 className="mt-6 font-bold text-neutral-black">
                  What You&apos;ll Learn
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {event.learnings.map((l) => (
                    <div
                      key={l}
                      className="rounded-2xl bg-primary-50 px-4 py-3 text-sm font-semibold text-primary-800"
                    >
                      {l}
                    </div>
                  ))}
                </div>
              </>
            ) : null}
          </>
        ) : null}

        {tab === "agenda" ? (
          <>
            <h2 className="font-bold text-neutral-black">Event Agenda</h2>
            <p className="mt-2 text-sm text-neutral-secondary">
              Here is the breakdown of sessions and timings for the day.
            </p>
            {agenda.length === 0 ? (
              <EmptyState
                compact
                className="mt-6 border-0 bg-transparent shadow-none"
                icon={CalendarClock}
                title="Agenda coming soon"
                description="Session times and breakdowns will appear here when the host publishes them."
              />
            ) : (
              <ul className="mt-6">
                {agenda.map((item, index) => (
                  <li key={item.id} className="flex gap-4 sm:gap-6">
                    <div className="w-fit pt-0.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ECEBF2] px-2.5 py-1.5 text-[11px] font-medium text-neutral-secondary sm:text-xs">
                        <Calendar className="size-3.5 shrink-0 text-primary-500" />
                        <span className="leading-tight">
                          {item.start} – {item.end}
                        </span>
                      </span>
                    </div>
                    <TagTimeline showLine={index < agenda.length - 1}>
                      <h3 className="font-bold text-neutral-black">
                        {item.title}
                      </h3>
                      {item.description ? (
                        <p className="mt-1 text-sm text-neutral-secondary">
                          {item.description}
                        </p>
                      ) : null}
                    </TagTimeline>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : null}

        {tab === "speakers" ? (
          <>
            <h2 className="font-bold">Featured Speakers</h2>
            {speakers.length === 0 ? (
              <EmptyState
                compact
                className="mt-4 border-0 bg-transparent shadow-none"
                icon={Mic2}
                title="No speakers listed"
                description="Hosts have not published speakers for this event yet."
              />
            ) : (
              <ul className="mt-4 divide-y divide-neutral-border">
                {speakers.map((s) => (
                  <li key={s.id} className="flex items-center gap-4 py-4">
                    <Avatar
                      size="lg"
                      initials={s.initials}
                      color={s.color}
                      src={
                        s.avatarUrl || getAvatarImageSrc(s.id)
                      }
                    />
                    <span className="min-w-0 flex-1">
                      <span className="font-bold">{s.name}</span>
                      <p className="text-xs text-neutral-secondary">{s.role}</p>
                    </span>
                    {s.company ? (
                      <span className="hidden rounded-full bg-neutral-surface px-2 py-1 text-xs sm:inline">
                        {s.company}
                      </span>
                    ) : (
                      <span className="rounded-full bg-neutral-surface px-2 py-1 text-xs">
                        {s.tag}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : null}

        {tab === "requirements" ? (
          <EventRequirementsList items={requirements} />
        ) : null}

        {tab === "faqs" ? <EventFaqAccordion faqs={faqs} /> : null}

        {tab === "location" ? (
          eventIsVirtual(event) ? (
            <>
              <h2 className="font-bold">Join online</h2>
              <p className="mt-2 text-sm text-neutral-secondary">
                This is a virtual event. Join from anywhere.
              </p>
              <div className="mt-4 flex min-h-[10rem] flex-col items-center justify-center gap-3 rounded-2xl bg-primary-50/80 px-4 py-8 text-center">
                <Video className="size-10 text-primary-500" />
                <p className="text-sm font-semibold text-neutral-black">
                  {eventLocationLabel(event)}
                </p>
                {isRegistered && event.platformUrl ? (
                  <>
                    <Button variant="brand" className="mt-2 rounded-full" asChild>
                      <a
                        href={event.platformUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open event link
                      </a>
                    </Button>
                    <a
                      href={event.platformUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="max-w-full break-all text-xs font-medium text-primary-600 hover:underline"
                    >
                      {event.platformUrl}
                    </a>
                  </>
                ) : !isRegistered ? (
                  <p className="max-w-sm text-xs text-neutral-secondary">
                    {event.hasLiveRoom
                      ? "RSVP to receive access details and join the in-app live room when the event starts."
                      : "RSVP to receive access details before the event starts."}
                  </p>
                ) : null}
                {event.hasLiveRoom && isRegistered ? (
                  <Button variant="brand" className="mt-4 rounded-full" asChild>
                    <Link href={eventLivePath(event.id, { phase: "waiting" })}>
                      Join live room
                    </Link>
                  </Button>
                ) : isRegistered && !event.hasLiveRoom ? (
                  <p className="mt-4 text-xs text-neutral-secondary">
                    In-app live room is not available for this event yet.
                  </p>
                ) : null}
              </div>
            </>
          ) : (
            <EventLocationPanel event={event} />
          )
        ) : null}
          </div>
        </div>

        <aside className={eventDetailSideAside}>
          {showInPersonTicketAside ? (
            <EventLocationAside
              event={event}
              ticket={ticket}
              ticketLoading={ticketQuery.isPending}
            />
          ) : showVirtualTicketAside ? (
            <EventVirtualTicketAside event={event} />
          ) : (
            <EventInfoAside
              event={event}
              onWaitlist={Boolean(event.isOnWaitlist)}
            />
          )}
        </aside>
      </div>

      {showMobileRsvpBar ? (
        <EventDetailMobileRsvpBar
          event={event}
          onWaitlist={Boolean(event.isOnWaitlist)}
        />
      ) : null}
    </div>
  );
}

function TagTimeline({
  children,
  showLine,
}: {
  children: React.ReactNode;
  showLine: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex min-w-0 flex-1 gap-3",
        showLine ? "pb-2" : "pb-0"
      )}
    >
      <div className="flex flex-col items-center pt-1">
        <span className="size-2.5 shrink-0 rounded-full bg-primary-500 ring-4 ring-primary-100" />
        {showLine ? (
          <span className="mt-1 w-px flex-1 bg-primary-200" aria-hidden />
        ) : null}
      </div>
      <div className="min-w-0 flex-1 pb-1">{children}</div>
    </div>
  );
}

function IconBtn({
  icon: Icon,
  label,
  onClick,
  active = false,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-full border border-neutral-border transition-colors hover:bg-neutral-surface",
        active &&
          "border-primary-500 bg-primary-50 text-primary-600 hover:bg-primary-100",
      )}
    >
      <Icon className={cn("size-5", active && "fill-current")} />
    </button>
  );
}