"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Calendar,
  Home,
  LayoutGrid,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Search,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";

import { useChallengesNavBadge } from "@/components/challenges/use-challenges-nav-badge";
import { useChatNavUnread } from "@/components/chat/use-chat-nav-unread";
import { SidebarAccountMenu } from "@/components/app/sidebar-account-menu";
import { Button } from "@/components/ui/button";
import { postsSearchPath } from "@/lib/posts/search-routes";
import { mobileOnlyBlock, mobileOnlyFlex } from "@/lib/layout-breakpoints";
import { cn } from "@/lib/utils";

const SEARCH_NAV = {
  href: postsSearchPath(),
  label: "Search",
  icon: Search,
} as const;

const NAV = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/spaces", label: "Spaces", icon: LayoutGrid },
  { href: "/events", label: "Events", icon: Calendar },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/circles", label: "Private Circles", icon: Users },
  { href: "/sisters-near-you", label: "Sisters Near You", icon: MapPin },
  { href: "/learning", label: "Learning Hub", icon: BookOpen },
  { href: "/lifestyle", label: "Dang Lifestyle", icon: Sparkles },
  { href: "/challenges", label: "Challenges", icon: Trophy },
  { href: "#more", label: "More", icon: MoreHorizontal },
] as const;

type AppSidebarProps = {
  onCreatePost?: () => void;
  className?: string;
  compact?: boolean;
  shellGutter?: boolean;
};

export const AppSidebar = React.memo(function AppSidebar({
  onCreatePost,
  className,
  compact = false,
  shellGutter = false,
}: AppSidebarProps) {
  const pathname = usePathname();
  const chatUnread = useChatNavUnread();
  const challengesPending = useChallengesNavBadge();

  const navItems = React.useMemo(() => {
    if (!compact) return NAV;
    return [NAV[0], SEARCH_NAV, ...NAV.slice(1)] as const;
  }, [compact]);

  return (
    <aside
      className={cn(
        "flex h-full flex-col",
        shellGutter
          ? "rounded-[20px]"
          : "border-r border-neutral-border bg-white",
        compact ? "w-[72px] px-2 py-4" : "w-[272px] px-3 py-5",
        className
      )}
      style={shellGutter ? undefined : { backgroundColor: "#FFFFFF" }}
    >
      <Link
        href="/home"
        className={cn(
          "mb-6 flex items-center gap-2 px-2",
          compact && "justify-center px-0"
        )}
      >
        {!compact ? (
          <span className="text-xl font-bold tracking-tight text-neutral-black">
            Dang!
          </span>
        ) : (
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-500 text-sm font-bold text-white">
            D
          </span>
        )}
      </Link>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const { href, label, icon: Icon } = item;
          let badge: number | undefined;
          if (href === "/chat") {
            badge = chatUnread > 0 ? chatUnread : undefined;
          } else if (href === "/challenges") {
            badge = challengesPending > 0 ? challengesPending : undefined;
          }
          const active =
            href === postsSearchPath()
              ? pathname === "/community"
                || pathname.startsWith("/community/")
              : href === "/home"
              ? pathname.startsWith("/home") ||
                (pathname.startsWith("/posts") &&
                  !pathname.startsWith("/spaces"))
                : href === "/spaces"
                  ? pathname === "/spaces" ||
                    pathname.startsWith("/spaces/")
                  : href === "/events"
                    ? pathname === "/events" ||
                      pathname.startsWith("/events/")
                    : href === "/sisters-near-you"
                  ? pathname === "/sisters-near-you" ||
                    pathname.startsWith("/sisters-near-you/")
                  : href === "/learning"
                    ? pathname === "/learning" ||
                      pathname.startsWith("/learning/")
                    : href === "/lifestyle"
                      ? pathname === "/lifestyle" ||
                        pathname.startsWith("/lifestyle/")
                      : href === "/challenges"
                        ? pathname === "/challenges" ||
                          pathname.startsWith("/challenges/")
                        : href === "/chat"
                          ? pathname === "/chat" ||
                            pathname.startsWith("/chat/")
                          : href === "/circles"
                            ? pathname === "/circles" ||
                              pathname.startsWith("/circles/")
                            : false;
          return (
            <Link
              key={label}
              href={href.startsWith("#") ? "/home" : href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                compact && "justify-center px-0",
                active
                  ? "bg-primary-50 text-primary-700"
                  : "text-neutral-dark hover:bg-neutral-surface"
              )}
              title={label}
            >
              <span className="relative shrink-0">
                <Icon
                  className="size-5"
                  strokeWidth={active ? 2.25 : 1.75}
                />
                {compact && badge ? (
                  <SidebarNavBadge value={badge} variant="icon" />
                ) : null}
              </span>
              {!compact ? (
                <>
                  <span className="flex-1 truncate font-medium">{label}</span>
                  {badge ? (
                    <SidebarNavBadge value={badge} />
                  ) : null}
                </>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 pt-3">
        <Button
          variant="brand"
          className={cn("w-full rounded-full", compact && "px-0")}
          onClick={onCreatePost}
          aria-label="Create post"
        >
          {compact ? "+" : "Post"}
        </Button>

        <SidebarAccountMenu compact={compact} />
      </div>
    </aside>
  );
});

export const MobileTopBar = React.memo(function MobileTopBar() {
  const pathname = usePathname();
  const isHome = pathname === "/home" || pathname.startsWith("/home/");

  if (isHome) return null;

  return (
    <header
      className={cn(
        "sticky top-0 z-30 h-14 items-center justify-between border-b border-neutral-border bg-neutral-white/95 px-4 backdrop-blur",
        mobileOnlyFlex,
      )}
    >
      <Link href="/home" className="flex items-center gap-2">
        <span className="text-lg font-bold text-neutral-black">Dang!</span>
      </Link>
      <Link
        href={postsSearchPath()}
        className="inline-flex size-9 items-center justify-center rounded-full text-neutral-dark hover:bg-neutral-surface"
        aria-label="Search"
      >
        <Search className="size-5" />
      </Link>
    </header>
  );
});

export const MobileBottomNav = React.memo(function MobileBottomNav() {
  const pathname = usePathname();

  const items = [
    { href: "/home", label: "Home", icon: Home },
    { href: postsSearchPath(), label: "Search", icon: Search },
    { href: "/spaces", label: "Spaces", icon: LayoutGrid },
    { href: "/events", label: "Events", icon: Calendar },
    { href: "/chat", label: "Chat", icon: MessageCircle },
  ] as const;

  const isActive = (href: string) => {
    if (href === postsSearchPath()) {
      return pathname === "/community" || pathname.startsWith("/community/");
    }
    if (href === "/home") {
      return (
        pathname === "/home" ||
        pathname.startsWith("/home/") ||
        pathname.startsWith("/posts/")
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav
      className={cn(
        "fixed bottom-2.5 left-5 right-5 z-30 rounded-[24px] border border-neutral-border bg-neutral-white/95 shadow-sm backdrop-blur",
        mobileOnlyBlock,
      )}
    >
      <ul className="flex h-14 items-center justify-between px-3">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 text-[10px] font-medium",
                  active ? "text-primary-600" : "text-neutral-placeholder",
                )}
              >
                <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
});

export const MobileFloatingPostButton = React.memo(
  function MobileFloatingPostButton({
    onCreatePost,
  }: {
    onCreatePost?: () => void;
  }) {
    return (
      <button
        type="button"
        onClick={onCreatePost}
        className={cn(
          "fixed bottom-[4.75rem] right-5 z-40 size-12 items-center justify-center rounded-full bg-primary-500 text-2xl leading-none text-white shadow-lg",
          mobileOnlyFlex,
        )}
        aria-label="Create post"
      >
        +
      </button>
    );
  },
);

function sidebarNavBadgeLabel(value: number): string {
  if (value > 99) return "99+";
  if (value > 9) return "9+";
  return String(value);
}

function SidebarNavBadge({
  value,
  variant = "trailing",
}: {
  value: number;
  variant?: "trailing" | "icon";
}) {
  const label = sidebarNavBadgeLabel(value);
  const single = label.length === 1;
  const base =
    "inline-flex shrink-0 items-center justify-center rounded-full bg-primary-500 font-bold leading-none text-white tabular-nums";

  if (variant === "icon") {
    return (
      <span
        className={cn(
          base,
          "absolute -right-1.5 -top-1.5",
          single ? "size-[18px] text-[9px]" : "h-[18px] min-w-[18px] px-0.5 text-[8px]",
        )}
      >
        {label}
      </span>
    );
  }

  return (
    <span
      className={cn(
        base,
        single ? "size-5 text-[10px]" : "h-5 min-w-5 px-1 text-[9px]",
      )}
    >
      {label}
    </span>
  );
}
