"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Ban,
  Bookmark,
  CalendarDays,
  CalendarHeart,
  SearchX,
  Ticket,
} from "lucide-react";

import {
  EVENTS_LIST_DEFAULT_PAGE_SIZE,
  useEventsListQuery,
  useMyEventsQuery,
} from "@/app/events/api-requests";
import { EventCard } from "@/components/events/event-card";
import { EventFeaturedHero } from "@/components/events/event-featured-hero";
import { EventMyRow } from "@/components/events/event-my-row";
import { EventsDiscoverToolbar } from "@/components/events/events-discover-toolbar";
import { EventsFilterChips } from "@/components/events/events-filter-chips";
import { EventsPageChrome } from "@/components/events/events-page-chrome";
import { EventsModals } from "@/components/events/events-modals";
import { EmptyState } from "@/components/ui/empty-state";
import { PagePagination } from "@/components/ui/page-pagination";
import {
  DISCOVER_CHIP_ALL,
  EVENT_CATEGORIES,
  type MyEventsFilter,
  parseEventsHubTab,
  parseMyEventsFilter,
} from "@/lib/events-data";
import { getApiErrorMessage } from "@/lib/api-error";

function myEventsEmptyState(filter: MyEventsFilter) {
  switch (filter) {
    case "saved":
      return {
        icon: Bookmark,
        title: "No saved events",
        description: "Save events you like from Discover and they will appear here.",
      };
    case "completed":
      return {
        icon: Ticket,
        title: "No completed events",
        description: "Events you have attended will show up in this list.",
      };
    case "cancelled":
      return {
        icon: Ban,
        title: "No cancelled events",
        description: "Cancelled or declined registrations appear here.",
      };
    default:
      return {
        icon: CalendarHeart,
        title: "No upcoming events",
        description: "When you register for an event, it will show up here.",
      };
  }
}

export function EventsMainView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tab = parseEventsHubTab(searchParams.get("tab"));
  const myFilter = parseMyEventsFilter(searchParams.get("filter"));
  const [category, setCategory] = React.useState<string>(DISCOVER_CHIP_ALL);
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(EVENTS_LIST_DEFAULT_PAGE_SIZE);

  const categoryParam =
    category === DISCOVER_CHIP_ALL ? undefined : category;

  const listQuery = useEventsListQuery({
    category: categoryParam,
    page,
    pageSize,
  });

  const myEventsEnabled = tab === "my";
  const myQuery = useMyEventsQuery(myFilter, { enabled: myEventsEnabled });

  React.useEffect(() => {
    setPage(1);
  }, [category]);

  const pageData = listQuery.data;
  const events = pageData?.events ?? [];
  const totalPages = pageData?.totalPages ?? 1;
  const listPage = pageData?.page ?? page;

  const featured =
    listPage === 1
      ? events.find((e) => e.featured) ?? events[0] ?? null
      : events.find((e) => e.featured) ?? null;

  const listEvents = featured
    ? events.filter((e) => e.id !== featured.id)
    : events;

  const myRows = myQuery.data ?? [];
  const showDiscoverSkeleton = listQuery.isPending && !pageData;

  const setMyFilter = (filter: string) => {
    const next = new URLSearchParams(searchParams.toString());
    next.set("tab", "my");
    next.set("filter", filter);
    router.push(`/events?${next.toString()}`);
  };

  const setCategoryAndReset = (next: string) => {
    setCategory(next);
    setPage(1);
  };

  return (
    <>
      <EventsModals />
      <div className="pb-10">
        <EventsPageChrome
          subtitle={
            tab === "my"
              ? "Events you've registered for, saved and attended."
              : undefined
          }
        />

        {tab === "discover" ? (
          <>
            {listQuery.isError ? (
              <EmptyState
                className="mt-6"
                icon={CalendarDays}
                title="Could not load events"
                description={getApiErrorMessage(
                  listQuery.error,
                  "Try again in a moment.",
                )}
                iconClassName="text-error"
                iconWrapClassName="bg-secondary-50"
              />
            ) : null}

            {!listQuery.isError && featured ? (
              <EventFeaturedHero event={featured} />
            ) : !listQuery.isError && showDiscoverSkeleton ? (
              <div className="mt-6 h-48 animate-pulse rounded-2xl bg-neutral-surface" />
            ) : !listQuery.isError && events.length === 0 ? (
              <EmptyState
                className="mt-6"
                icon={CalendarDays}
                title="No upcoming events"
                description="Check back soon — new gatherings are added regularly."
              />
            ) : null}

            <EventsDiscoverToolbar className="mt-8" />

            <EventsFilterChips
              className="mt-4"
              value={category}
              onChange={setCategoryAndReset}
              items={[
                { id: DISCOVER_CHIP_ALL, label: "All" },
                ...EVENT_CATEGORIES.map((c) => ({ id: c, label: c })),
              ]}
            />

            {!listQuery.isError ? (
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {showDiscoverSkeleton
                  ? [1, 2, 3, 4, 5, 6].map((i) => (
                      <li
                        key={i}
                        className="h-64 animate-pulse rounded-2xl bg-neutral-surface"
                      />
                    ))
                  : listEvents.length === 0 && events.length > 0
                    ? (
                      <li className="col-span-full">
                        <EmptyState
                          compact
                          icon={SearchX}
                          title="No events in this category"
                          description="Try another category or check back later."
                        />
                      </li>
                    )
                    : listEvents.map((event) => (
                      <li key={event.id}>
                        <EventCard event={event} />
                      </li>
                    ))}
              </ul>
            ) : null}

            {!showDiscoverSkeleton &&
            !listQuery.isError &&
            events.length > 0 ? (
              <footer className="mt-8 w-full border-t border-neutral-border py-4">
                <PagePagination
                  page={pageData?.page ?? page}
                  pageSize={pageData?.pageSize ?? pageSize}
                  totalPages={totalPages}
                  disabled={listQuery.isFetching}
                  onPageChange={setPage}
                  onPageSizeChange={(size) => {
                    setPageSize(size);
                    setPage(1);
                  }}
                />
              </footer>
            ) : null}
          </>
        ) : (
          <>
            <EventsFilterChips
              className="mt-6"
              value={myFilter}
              onChange={setMyFilter}
              items={[
                { id: "upcoming", label: "Upcoming" },
                { id: "saved", label: "Saved" },
                { id: "completed", label: "Completed" },
                { id: "cancelled", label: "Cancelled" },
              ]}
            />
            {myQuery.isError ? (
              <EmptyState
                className="mt-6"
                icon={Ticket}
                title="Could not load your events"
                description={getApiErrorMessage(
                  myQuery.error,
                  "Try again in a moment.",
                )}
                iconClassName="text-error"
                iconWrapClassName="bg-secondary-50"
              />
            ) : null}
            {!myQuery.isError && myFilter === "saved" ? (
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {myQuery.isPending
                  ? [1, 2].map((i) => (
                      <li
                        key={i}
                        className="h-56 animate-pulse rounded-2xl bg-neutral-surface"
                      />
                    ))
                  : myRows.map(({ event }) => (
                      <li key={event.id}>
                        <EventCard event={event} variant="saved" />
                      </li>
                    ))}
                {!myQuery.isPending && myRows.length === 0 ? (
                  <li className="col-span-full">
                    <EmptyState compact {...myEventsEmptyState(myFilter)} />
                  </li>
                ) : null}
              </ul>
            ) : !myQuery.isError ? (
              <ul className="mt-6 space-y-3">
                {myQuery.isPending
                  ? [1, 2].map((i) => (
                      <li
                        key={i}
                        className="h-28 animate-pulse rounded-2xl bg-neutral-surface"
                      />
                    ))
                  : myRows.map(({ event, reg }) => (
                      <li key={`${event.id}-${reg.status}`}>
                        <EventMyRow event={event} reg={reg} />
                      </li>
                    ))}
                {!myQuery.isPending && myRows.length === 0 ? (
                  <li>
                    <EmptyState compact {...myEventsEmptyState(myFilter)} />
                  </li>
                ) : null}
              </ul>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}