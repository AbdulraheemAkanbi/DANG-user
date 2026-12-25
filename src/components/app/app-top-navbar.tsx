"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, MoreHorizontal } from "lucide-react";
import Image from "next/image";

import {
  AccountMenuList,
  useAccountMenuPopover,
} from "@/components/app/sidebar-account-menu";
import { Avatar } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useNotificationsUnreadCountQuery } from "@/app/notifications/api-requests";
import { FeedSearchNav } from "@/components/feed/feed-search-nav";
import { CURRENT_USER } from "@/lib/dummy-data";
import { cn } from "@/lib/utils";

export const AppTopNavbar = React.memo(function AppTopNavbar({
  flush = false,
}: {
  /** No horizontal padding — shell gutters own the outer spacing */
  flush?: boolean;
}) {
  const unreadQuery = useNotificationsUnreadCountQuery();
  const unreadCount = unreadQuery.data ?? 0;
  const menu = useAccountMenuPopover();

  return (
    <header
      className={cn(
        "sticky top-0 z-40 hidden w-full bg-neutral-background min-[521px]:block"
      )}
    >
      <div
        className={cn(
          "flex items-center gap-4 py-3 sm:py-4",
          flush ? "px-0" : "px-4 sm:px-8"
        )}
      >
        <FeedSearchNav
          variant="navbar"
          placeholder="Search posts, people, hashtags…"
          className="min-w-0 flex-1"
        />

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link
            href="/notifications"
            className="relative inline-flex size-10 items-center justify-center rounded-full text-neutral-dark transition-colors hover:bg-neutral-white"
            aria-label="Notifications"
          >
            <Bell className="size-5" strokeWidth={1.75} />
            {unreadCount > 0 ? (
              <span
                className="absolute right-2 top-2 size-2 rounded-full bg-secondary-500 ring-2 ring-neutral-background"
                aria-hidden
              />
            ) : null}
          </Link>

          <span className="hidden h-8 w-px bg-neutral-border sm:block" aria-hidden />

          <button
            type="button"
            className="inline-flex rounded-full p-0.5 transition-opacity hover:opacity-90"
            aria-label={`${CURRENT_USER.name} profile`}
          >
            {CURRENT_USER.avatarSrc ? (
              <span className="relative block size-9 overflow-hidden rounded-full">
                <Image
                  src={CURRENT_USER.avatarSrc}
                  alt=""
                  width={36}
                  height={36}
                  className="size-9 object-cover"
                />
              </span>
            ) : (
              <Avatar
                initials={CURRENT_USER.initials}
                color={CURRENT_USER.color}
                size="sm"
                className="size-9 text-sm"
              />
            )}
          </button>

          <Popover open={menu.open} onOpenChange={menu.onOpenChange}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="inline-flex size-10 items-center justify-center rounded-full text-neutral-dark transition-colors hover:bg-neutral-white"
                aria-label="More options"
              >
                <MoreHorizontal className="size-5" strokeWidth={1.75} />
              </button>
            </PopoverTrigger>
            <PopoverContent
              side="bottom"
              align="end"
              sideOffset={8}
              className="w-[240px] rounded-[24px] border-neutral-border p-2 shadow-[0_8px_30px_rgba(26,26,26,0.12)]"
            >
              <AccountMenuList onNavigate={menu.close} />
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  );
});