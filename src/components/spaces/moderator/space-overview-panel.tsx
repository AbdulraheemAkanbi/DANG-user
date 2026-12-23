"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  ChevronRight,
  Layers,
  Loader2,
  PencilLine,
  UserPlus,
  Users,
} from "lucide-react";

import { useSpaceNotificationsPreviewQuery } from "@/app/notifications/api-requests";
import { NotificationRow } from "@/components/notifications/notification-row";
import { EmptyState } from "@/components/ui/empty-state";
import type { SpaceDetail } from "@/lib/spaces-data";
import { cn } from "@/lib/utils";

type SpaceOverviewPanelProps = {
  space: SpaceDetail;
  spaceId: string;
  onCreatePost: () => void;
  onInviteMembers: () => void;
  onManageMods: () => void;
  onViewAllActivity: () => void;
};

export function SpaceOverviewPanel({
  space,
  spaceId,
  onCreatePost,
  onInviteMembers,
  onManageMods,
  onViewAllActivity,
}: SpaceOverviewPanelProps) {
  const pending = space.pendingPostCount ?? 0;
  const activityQuery = useSpaceNotificationsPreviewQuery(spaceId);
  const items = activityQuery.data?.items ?? [];

  const queueHref = `/spaces/${spaceId}/moderation`;
  const queueClickable = pending > 0;

  return (
    <div className="flex flex-col gap-4 py-4">
      {queueClickable ? (
        <Link
          href={queueHref}
          className="flex items-center gap-3 rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 transition-colors hover:bg-primary-50/80"
        >
          <ModerationQueueCardContent pending={pending} showChevron />
        </Link>
      ) : (
        <div
          className="flex items-center gap-3 rounded-2xl border border-neutral-border bg-neutral-surface px-4 py-3"
          aria-label="Moderation queue empty"
        >
          <ModerationQueueCardContent pending={pending} />
        </div>
      )}

      <section>
        <h2 className="mb-3 text-sm font-bold text-neutral-black">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <QuickActionCard
            icon={PencilLine}
            label="Create Post"
            onClick={onCreatePost}
          />
          <QuickActionCard
            icon={UserPlus}
            label="Invite Members"
            onClick={onInviteMembers}
          />
          <QuickActionCard
            icon={Users}
            label="Manage Mods"
            onClick={onManageMods}
          />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-neutral-border bg-neutral-white">
        <div className="flex items-center justify-between border-b border-neutral-border px-4 py-3">
          <h2 className="text-sm font-bold text-neutral-black">
            Recent Activity
          </h2>
          <button
            type="button"
            className="text-xs font-semibold text-primary-600 hover:text-primary-700"
            onClick={onViewAllActivity}
          >
            View all
          </button>
        </div>

        {activityQuery.isLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="size-7 animate-spin text-primary-500" />
          </div>
        ) : null}

        {activityQuery.isError ? (
          <EmptyState
            compact
            className="py-8"
            icon={Activity}
            title="Couldn't load activity"
            description="Try again in a moment."
          />
        ) : null}

        {!activityQuery.isLoading
        && !activityQuery.isError
        && items.length === 0 ? (
          <EmptyState
            compact
            className="py-8"
            icon={Activity}
            title="No recent activity"
            description="Replies, reposts, and engagement on space posts will show up here."
            actions={
              <button
                type="button"
                className="text-sm font-semibold text-primary-600 hover:underline"
                onClick={onViewAllActivity}
              >
                Go to Trending
              </button>
            }
          />
        ) : null}

        {!activityQuery.isLoading && !activityQuery.isError && items.length > 0 ? (
          <ul className="divide-y divide-neutral-border">
            {items.map((item) => (
              <li key={item.id}>
                <NotificationRow item={item} />
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}

function ModerationQueueCardContent({
  pending,
  showChevron = false,
}: {
  pending: number;
  showChevron?: boolean;
}) {
  return (
    <>
      <span
        className={cn(
          "flex size-10 items-center justify-center rounded-xl shadow-sm",
          showChevron
            ? "bg-white text-primary-600"
            : "bg-neutral-white text-neutral-placeholder",
        )}
      >
        <Layers className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-neutral-black">
          Moderation Queue
        </span>
        <span className="block text-xs text-neutral-secondary">
          {pending} pending post{pending === 1 ? "" : "s"}
        </span>
      </span>
      {showChevron ? (
        <ChevronRight className="size-5 text-neutral-placeholder" />
      ) : null}
    </>
  );
}

function QuickActionCard({
  icon: Icon,
  label,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-col items-start gap-3 rounded-2xl border border-neutral-border bg-neutral-white p-4 text-left shadow-sm transition-colors hover:border-primary-200",
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        <Icon className="size-5" />
      </span>
      <span className="text-sm font-semibold text-neutral-black">{label}</span>
    </button>
  );
}