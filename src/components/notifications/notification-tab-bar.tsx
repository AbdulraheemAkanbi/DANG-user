"use client";

import * as React from "react";

import type { NotificationTabId } from "@/lib/notifications-data";
import { NOTIFICATION_TABS } from "@/lib/notifications-data";
import { cn } from "@/lib/utils";

const TAB_LABELS: Record<NotificationTabId, string> = {
  all: "All",
  mentions: "Mentions",
  updates: "Updates",
};

type NotificationTabBarProps = {
  tab: NotificationTabId;
  onTabChange: (tab: NotificationTabId) => void;
};

export const NotificationTabBar = React.memo(function NotificationTabBar({
  tab,
  onTabChange,
}: NotificationTabBarProps) {
  return (
    <div
      role="tablist"
      className="flex w-full border-b border-neutral-border"
    >
      {NOTIFICATION_TABS.map((id) => {
        const active = tab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onTabChange(id)}
            className={cn(
              "relative flex-1 py-3 text-center text-sm font-medium transition-colors",
              active
                ? "font-bold text-primary-500"
                : "text-neutral-placeholder hover:text-neutral-dark"
            )}
          >
            {TAB_LABELS[id]}
            {active ? (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
});