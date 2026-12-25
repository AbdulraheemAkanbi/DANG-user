"use client";

import * as React from "react";

import { AppAside } from "@/components/app/app-aside";
import { AppAsideSlot } from "@/components/app/app-aside-slot";
import { AppTopNavbar } from "@/components/app/app-top-navbar";
import { MobileNavDrawer } from "@/components/app/mobile-nav-drawer";
import { MobileNavProvider } from "@/components/app/mobile-nav-context";
import {
  AppSidebar,
  MobileBottomNav,
  MobileFloatingPostButton,
  MobileTopBar,
} from "@/components/app/app-sidebar";
import { CreatePostModal } from "@/components/feed/create-post-modal";
import {
  shellGutterClassic,
  shellGutterClassicRow,
  shellGutterOuterY,
  shellGutterRowGap,
  shellInsetX,
  shellMainContentInsetX,
  shellMainMobilePad,
  shellRowGap,
  shellSidebarCompact,
  shellSidebarFull,
  shellSidebarWrap,
} from "@/lib/layout-breakpoints";
import { cn } from "@/lib/utils";

type AppShellProps = {
  children: React.ReactNode;
  showAside?: boolean;
  showTopNavbar?: boolean;
  aside?: React.ReactNode;
  shellGutter?: boolean;
  showSidebar?: boolean;
  /** Progressive px inset — off for in-page split layouts (e.g. spaces detail) */
  shellEdgeInset?: boolean;
};

export function AppShell({
  children,
  showAside = true,
  showTopNavbar = false,
  aside,
  shellGutter = false,
  showSidebar = true,
  shellEdgeInset = true,
}: AppShellProps) {
  const [createOpen, setCreateOpen] = React.useState(false);

  const openCreate = React.useCallback(() => setCreateOpen(true), []);
  const onCreateOpenChange = React.useCallback((open: boolean) => {
    setCreateOpen(open);
  }, []);

  return (
    <MobileNavProvider>
      <div className="min-h-dvh bg-neutral-background text-neutral-black">
        <div
          className={cn(
            "flex min-h-dvh w-full min-[1400px]:mx-auto min-[1400px]:max-w-[1440px]",
            shellEdgeInset
              ? shellInsetX
              : shellGutter && shellGutterClassic,
            shellEdgeInset && shellGutter && shellGutterOuterY,
          )}
        >
          {showSidebar ? (
            <div
              className={cn(
                "sticky top-0 shrink-0",
                shellSidebarWrap,
                shellGutter
                  ? "h-dvh self-start xl:h-[calc(100dvh-1.5rem)]"
                  : "h-dvh",
              )}
            >
              <AppSidebar
                onCreatePost={openCreate}
                shellGutter={shellGutter}
                className={shellSidebarFull}
              />
              <AppSidebar
                compact
                onCreatePost={openCreate}
                shellGutter={shellGutter}
                className={shellSidebarCompact}
              />
            </div>
          ) : null}

          <div className="flex min-w-0 flex-1 flex-col">
            {showTopNavbar ? <AppTopNavbar flush={shellGutter} /> : null}
            <MobileTopBar />
            <div
              className={cn(
                "flex w-full min-h-0 flex-1 items-start",
                shellEdgeInset
                  ? shellGutter
                    ? shellGutterRowGap
                    : shellRowGap
                  : shellGutter && shellGutterClassicRow,
              )}
            >
              <main
                className={cn(
                  "min-w-0 flex-1",
                  shellMainContentInsetX,
                  shellMainMobilePad,
                )}
              >
                {children}
              </main>
              {aside ?? (showAside ? <AppAside shellGutter={shellGutter} /> : null) ? (
                <AppAsideSlot shellGutter={shellGutter}>
                  {aside ?? <AppAside shellGutter={shellGutter} />}
                </AppAsideSlot>
              ) : null}
            </div>
          </div>
        </div>

        <MobileBottomNav />
        <MobileFloatingPostButton onCreatePost={openCreate} />
        <MobileNavDrawer />
        <CreatePostModal open={createOpen} onOpenChange={onCreateOpenChange} />
      </div>
    </MobileNavProvider>
  );
}