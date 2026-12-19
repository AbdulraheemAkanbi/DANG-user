"use client";

import * as React from "react";

import { useMarkAllNotificationsReadMutation } from "@/app/notifications/api-requests";
import { NotificationsEnableBanner } from "@/components/push/notifications-enable-banner";
import { Button } from "@/components/ui/button";
import { NotificationFeed } from "@/components/notifications/notification-feed";
import { NotificationTabBar } from "@/components/notifications/notification-tab-bar";
import type { NotificationTabId } from "@/lib/notifications-data";

export function NotificationsView() {
  const [tab, setTab] = React.useState<NotificationTabId>("all");
  const markAllRead = useMarkAllNotificationsReadMutation();

  return (
    <div className="min-h-full w-full bg-neutral-background pb-8">
      <div className="flex items-center justify-between gap-3 pt-4 sm:pt-6">
        <h1 className="text-2xl font-bold text-neutral-black">Notification</h1>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="shrink-0 rounded-full text-primary-600"
          disabled={markAllRead.isPending}
          onClick={() => markAllRead.mutate()}
        >
          Mark all read
        </Button>
      </div>

      <div className="mt-4">
        <NotificationsEnableBanner />
        <NotificationTabBar tab={tab} onTabChange={setTab} />
      </div>

      <div className="mt-6">
        <NotificationFeed tab={tab} />
      </div>
    </div>
  );
}