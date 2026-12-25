"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Headphones,
  History,
  LogOut,
  MapPin,
  Settings,
  Sparkles,
  Trophy,
  User,
  Users,
  X,
} from "lucide-react";

import { useMobileNav } from "@/components/app/mobile-nav-context";
import { useLogoutMutation, useAuthSession } from "@/app/signin/request";
import { Avatar } from "@/components/ui/avatar";
import { sessionMemberDisplay } from "@/lib/users/session-display";
import { mobileOnlyBlock } from "@/lib/layout-breakpoints";
import { cn } from "@/lib/utils";

const DRAWER_NAV = [
  { href: "/profile", label: "Profile", icon: User },
  { href: "/circles", label: "Private Circles", icon: Users },
  { href: "/sisters-near-you", label: "Sisters Near You", icon: MapPin },
  { href: "/learning", label: "Learning Hub", icon: BookOpen },
  { href: "/lifestyle", label: "Dang Lifestyle", icon: Sparkles },
  { href: "/history", label: "History", icon: History },
  { href: "/challenges", label: "Challenges", icon: Trophy },
] as const;

const DRAWER_SECONDARY = [
  { href: "/help", label: "Help & Support", icon: Headphones },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/profile") {
    return pathname === "/profile" || pathname.startsWith("/profile/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileNavDrawer() {
  const { drawerOpen, closeDrawer } = useMobileNav();
  const pathname = usePathname();
  const { data: user } = useAuthSession();
  const display = sessionMemberDisplay(user);
  const logout = useLogoutMutation();

  React.useEffect(() => {
    closeDrawer();
  }, [pathname, closeDrawer]);

  React.useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  if (!drawerOpen) return null;

  return (
    <div
      className={cn("fixed inset-0 z-50", mobileOnlyBlock)}
      role="dialog"
      aria-modal
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Close menu"
        onClick={closeDrawer}
      />
      <aside
        className="relative flex h-full w-[min(320px,88vw)] flex-col text-white shadow-xl"
        style={{
          background:
            "linear-gradient(165deg, #5F59DE 0%, #7B4BB9 48%, #8B54C9 100%)",
        }}
      >
        <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-12">
          <div className="min-w-0">
            <Avatar
              initials={display.initials}
              src={display.avatarUrl}
              size="lg"
              className="size-14 border-2 border-white/30"
            />
            <p className="mt-4 text-lg font-bold leading-tight">{display.name}</p>
            {display.handle ? (
              <p className="mt-0.5 text-sm text-white/80">{display.handle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4">
          {DRAWER_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeDrawer}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium transition-colors",
                  active ? "bg-white/20" : "hover:bg-white/10",
                )}
              >
                <Icon className="size-5 shrink-0" strokeWidth={1.75} />
                {item.label}
              </Link>
            );
          })}

          <div className="my-3 border-t border-white/25" aria-hidden />

          {DRAWER_SECONDARY.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeDrawer}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium transition-colors",
                  active ? "bg-white/20" : "hover:bg-white/10",
                )}
              >
                <Icon className="size-5 shrink-0" strokeWidth={1.75} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 px-5 pb-8 pt-2">
          <button
            type="button"
            disabled={logout.isPending}
            onClick={() => logout.mutate()}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] font-medium text-white/95 hover:bg-white/10"
          >
            <LogOut className="size-5" />
            Log out
          </button>
          <p className="px-3 pt-2 text-2xl font-bold tracking-tight">Dang!</p>
        </div>
      </aside>
    </div>
  );
}