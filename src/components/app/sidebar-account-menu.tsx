"use client";

import * as React from "react";
import Link from "next/link";
import {
  CreditCard,
  Headphones,
  History,
  LogOut,
  MoreHorizontal,
  Settings,
  Store,
  Trophy,
  User,
} from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAuthSession, useLogoutMutation } from "@/app/signin/request";
import { sessionMemberDisplay } from "@/lib/users/session-display";
import { cn } from "@/lib/utils";

const MENU_SECTIONS = [
  [
    { label: "Profile", icon: User },
    { label: "My business card", icon: CreditCard },
    { label: "History", icon: History },
  ],
  [
    { label: "Leaderboard", icon: Trophy },
    { label: "Business directory", icon: Store },
  ],
  [
    { label: "Help & support", icon: Headphones },
    { label: "Settings and privacy", icon: Settings },
  ],
] as const;

type SidebarAccountMenuProps = {
  compact?: boolean;
};

export const SidebarAccountMenu = React.memo(function SidebarAccountMenu({
  compact = false,
}: SidebarAccountMenuProps) {
  const { data: user, isPending } = useAuthSession();
  const display = sessionMemberDisplay(user);

  return (
    <Popover>
      {compact ? (
        <PopoverTrigger asChild>
          <button
            type="button"
            className="mx-auto inline-flex items-center justify-center rounded-full p-1 transition-colors hover:bg-neutral-surface"
            aria-label="Account menu"
          >
            <Avatar
              initials={display.initials}
              src={display.avatarUrl}
              size="sm"
            />
          </button>
        </PopoverTrigger>
      ) : (
        <div className="flex w-full items-center gap-1 rounded-xl px-2 py-1.5 transition-colors hover:bg-neutral-surface">
          <Link
            href="/profile"
            className="flex min-w-0 flex-1 items-center gap-3"
          >
            <Avatar
              initials={display.initials}
              src={display.avatarUrl}
              size="sm"
            />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-neutral-black">
                {isPending && !user ? "Loading…" : display.name}
              </span>
              <span className="block truncate text-xs text-neutral-placeholder">
                {display.handle}
              </span>
            </span>
          </Link>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-placeholder transition-colors hover:bg-neutral-border/50 hover:text-neutral-dark"
              aria-label="Account menu"
            >
              <MoreHorizontal className="size-4" />
            </button>
          </PopoverTrigger>
        </div>
      )}

      <PopoverContent
        side="top"
        align={compact ? "center" : "start"}
        sideOffset={10}
        className={cn(
          "w-[240px] rounded-[24px] border-neutral-border p-2",
          "shadow-[0_8px_30px_rgba(26,26,26,0.12)]"
        )}
      >
        <AccountMenuList />
      </PopoverContent>
    </Popover>
  );
});

export function AccountMenuList() {
  const logout = useLogoutMutation();

  return (
    <div className="flex flex-col">
      {MENU_SECTIONS.map((section, sectionIndex) => (
        <React.Fragment key={sectionIndex}>
          {sectionIndex > 0 ? (
            <div className="mx-2 my-1.5 h-px bg-neutral-border" />
          ) : null}
          <ul className="flex flex-col">
            {section.map(({ label, icon: Icon }) => (
              <li key={label}>
                {label === "Profile" ? (
                  <Link
                    href="/profile"
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-black transition-colors hover:bg-neutral-surface"
                  >
                    <Icon
                      className="size-[18px] shrink-0 text-neutral-dark"
                      strokeWidth={1.75}
                    />
                    {label}
                  </Link>
                ) : label === "History" ? (
                  <Link
                    href="/history"
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-black transition-colors hover:bg-neutral-surface"
                  >
                    <Icon
                      className="size-[18px] shrink-0 text-neutral-dark"
                      strokeWidth={1.75}
                    />
                    {label}
                  </Link>
                ) : label === "Help & support" ? (
                  <Link
                    href="/help"
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-black transition-colors hover:bg-neutral-surface"
                  >
                    <Icon
                      className="size-[18px] shrink-0 text-neutral-dark"
                      strokeWidth={1.75}
                    />
                    {label}
                  </Link>
                ) : label === "My business card" ? (
                  <Link
                    href="/profile/business-card"
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-black transition-colors hover:bg-neutral-surface"
                  >
                    <Icon
                      className="size-[18px] shrink-0 text-neutral-dark"
                      strokeWidth={1.75}
                    />
                    {label}
                  </Link>
                ) : label === "Settings and privacy" ? (
                  <Link
                    href="/settings"
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-black transition-colors hover:bg-neutral-surface"
                  >
                    <Icon
                      className="size-[18px] shrink-0 text-neutral-dark"
                      strokeWidth={1.75}
                    />
                    {label}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-black transition-colors hover:bg-neutral-surface"
                  >
                    <Icon
                      className="size-[18px] shrink-0 text-neutral-dark"
                      strokeWidth={1.75}
                    />
                    {label}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </React.Fragment>
      ))}

      <div className="mx-2 my-1.5 h-px bg-neutral-border" />

      <button
        type="button"
        disabled={logout.isPending}
        onClick={() => logout.mutate(false)}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-secondary-500 transition-colors hover:bg-secondary-50 disabled:opacity-60"
      >
        <LogOut className="size-[18px] shrink-0" strokeWidth={1.75} />
        {logout.isPending ? "Logging out…" : "Log out"}
      </button>
    </div>
  );
}
