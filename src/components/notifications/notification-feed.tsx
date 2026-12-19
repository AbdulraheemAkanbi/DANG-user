"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { AtSign, Bell, BellOff, Megaphone } from "lucide-react";

import {
  useMarkNotificationReadMutation,
  useNotificationsInfiniteQuery,
} from "@/app/notifications/api-requests";
import { NotificationRow } from "@/components/notifications/notification-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  clientFilterUpdatesTab,
  filterNotificationItemsByTab,
  groupNotificationsBySection,
} from "@/lib/notifications/normalize";
import type { NotificationTabId } from "@/lib/notifications-data";
import { getApiErrorMessage } from "@/lib/api-error";

const SECTION_LABELS = {
  today: "TODAY",
  yesterday: "YESTERDAY",
} as const;

function notificationTabEmptyState(tab: NotificationTabId): {
  icon: LucideIcon;
  title: string;
  description: string;
} {
  switch (tab) {
    case "mentions":
      return {
        icon: AtSign,
        title: "No mentions yet",
        description:
          "When someone mentions you in a post or reply, it will show up here.",
      };
    case "updates":
      return {
        icon: Megaphone,
        title: "No updates",
        description:
          "Event reminders, announcements, and other updates from Dang appear here.",
      };
    default:
      return {
        icon: Bell,
        title: "You're all caught up",
        description:
          "New replies, follows, mentions, and updates will land in this feed.",
      };
  }
}

function NotificationFeedSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="flex gap-3 rounded-xl border border-transparent py-4"
        >
          <div className="size-10 shrink-0 animate-pulse rounded-full bg-neutral-surface" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-4 w-4/5 max-w-md animate-pulse rounded bg-neutral-surface" />
            <div className="h-3 w-full max-w-sm animate-pulse rounded bg-neutral-surface" />
          </div>
        </div>
      ))}
    </div>
  );
}

type NotificationFeedProps = {
  tab: NotificationTabId;
};

export const NotificationFeed = React.memo(function NotificationFeed({
  tab,
}: NotificationFeedProps) {
  const query = useNotificationsInfiniteQuery(tab);
  const markRead = useMarkNotificationReadMutation();

  const items = React.useMemo(() => {
    const flat =
      query.data?.pages.flatMap((page) => page.items) ?? [];
    let filtered = filterNotificationItemsByTab(flat, tab);
    if (tab === "updates") {
      filtered = clientFilterUpdatesTab(filtered);
    }
    return filtered;
  }, [query.data?.pages, tab]);

  const groups = React.useMemo(
    () => groupNotificationsBySection(items),
    [items],
  );

  const handleOpen = React.useCallback(
    (id: string, unread?: boolean) => {
      if (unread) markRead.mutate(id);
    },
    [markRead],
  );

  if (query.isLoading) {
    return <NotificationFeedSkeleton />;
  }

  if (query.isError) {
    return (
      <EmptyState
        className="mt-2"
        compact
        icon={BellOff}
        title="Could not load notifications"
        description={getApiErrorMessage(
          query.error,
          "Try again in a moment.",
        )}
        iconClassName="text-error"
        iconWrapClassName="bg-secondary-50"
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            {query.isFetching ? "Retrying…" : "Try again"}
          </Button>
        }
      />
    );
  }

  if (groups.length === 0) {
    const empty = notificationTabEmptyState(tab);
    return (
      <EmptyState
        className="mt-2"
        compact
        icon={empty.icon}
        title={empty.title}
        description={empty.description}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <section key={group.section}>
          <h2 className="mb-2 text-xs font-bold tracking-wide text-neutral-placeholder">
            {SECTION_LABELS[group.section]}
          </h2>
          <div className="overflow-hidden rounded-2xl border border-neutral-border">
            {group.items.map((item) => (
              <NotificationRow
                key={item.id}
                item={item}
                onOpen={() => handleOpen(item.id, item.unread)}
              />
            ))}
          </div>
        </section>
      ))}

      {query.hasNextPage ? (
        <div className="flex justify-center pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            disabled={query.isFetchingNextPage}
            onClick={() => query.fetchNextPage()}
          >
            {query.isFetchingNextPage ? "Loading…" : "Load more"}
          </Button>
        </div>
      ) : null}
    </div>
  );
});