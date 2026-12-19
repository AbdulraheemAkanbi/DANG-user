"use client";

import * as React from "react";

import { AppAside } from "@/components/app/app-aside";
import { AppTopNavbar } from "@/components/app/app-top-navbar";
import {
  AppSidebar,
  MobileBottomNav,
  MobileTopBar,
} from "@/components/app/app-sidebar";
import { CreatePostModal } from "@/components/feed/create-post-modal";
import { cn } from "@/lib/utils";

type AppShellProps = {
  children: React.ReactNode;
  /** Hide right rail on denser pages like post details if needed */
  showAside?: boolean;
  /** Global search + bell + profile (Spaces flow only) */
  showTopNavbar?: boolean;
  /** Replace default home aside */
  aside?: React.ReactNode;
  /** Figma-style gutters between sidebar, main, and rail */
  shellGutter?: boolean;
  /** Immersive flows (e.g. lesson player) hide the global nav sidebar */
  showSidebar?: boolean;
};

export function AppShell({
  children,
  showAside = true,
  showTopNavbar = false,
  aside,
  shellGutter = false,
  showSidebar = true,
}: AppShellProps) {
  const [createOpen, setCreateOpen] = React.useState(false);

  const openCreate = React.useCallback(() => setCreateOpen(true), []);
  const onCreateOpenChange = React.useCallback((open: boolean) => {
    setCreateOpen(open);
  }, []);

  return (
    <div className="min-h-dvh bg-neutral-background text-neutral-black">
      <div
        className={cn(
          "flex min-h-dvh w-full min-[1400px]:mx-auto min-[1400px]:max-w-[1440px]",
          shellGutter && "gap-9 px-9 py-3"
        )}
      >
        {showSidebar ? (
          <div
            className={cn(
              "sticky top-0 hidden shrink-0 md:block",
              shellGutter ? "h-[calc(100dvh-1.5rem)] self-start" : "h-dvh"
            )}
          >
            <AppSidebar
              onCreatePost={openCreate}
              shellGutter={shellGutter}
              className="hidden lg:flex"
            />
            <AppSidebar
              compact
              onCreatePost={openCreate}
              shellGutter={shellGutter}
              className="flex lg:hidden"
            />
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          {showTopNavbar ? <AppTopNavbar flush={shellGutter} /> : null}
          <MobileTopBar />
          <div
            className={cn(
              "flex min-h-0 flex-1",
              shellGutter && "gap-9"
            )}
          >
            <main className="min-w-0 flex-1 pb-20 lg:pb-0">{children}</main>
            {aside ?? (showAside ? <AppAside shellGutter={shellGutter} /> : null)}
          </div>
        </div>
      </div>

      <MobileBottomNav onCreatePost={openCreate} />
      <CreatePostModal open={createOpen} onOpenChange={onCreateOpenChange} />
    </div>
  );
}
