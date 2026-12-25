"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

import { RightRailScrollSlot } from "@/components/app/right-rail-scroll-slot";
import {
  getHomeFeedTab,
  subscribeHomeFeedTab,
} from "@/lib/home-feed-tab";
import {
  shellHelpContactRightRail,
  shellHelpContactRightRailWidth,
  shellSistersRightRail,
  shellSistersRightRailWidth,
} from "@/lib/layout-breakpoints";

function useHomeFeedTab() {
  const [tab, setTab] = React.useState(getHomeFeedTab);
  React.useEffect(() => subscribeHomeFeedTab(() => setTab(getHomeFeedTab())), []);
  return tab;
}

function isHomeHubRoute(pathname: string, tab: ReturnType<typeof getHomeFeedTab>) {
  return (pathname === "/home" || pathname === "/home/") && tab === "hub";
}

/**
 * Right rail: X-style page scroll on long feeds. Dang Hub skips JS sync (hub main
 * column jumps when sections like Your spaces load after fetch — sync + transform
 * left phantom whitespace between rail widgets).
 */
export function AppAsideSlot({
  shellGutter = false,
  children,
}: {
  shellGutter?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const homeFeedTab = useHomeFeedTab();
  const scrollSync = !isHomeHubRoute(pathname, homeFeedTab);
  const isSistersRoute =
    pathname === "/sisters-near-you" || pathname.startsWith("/sisters-near-you/");
  const isHelpContactRoute = pathname === "/help/contact";

  return (
    <RightRailScrollSlot
      shellGutter={shellGutter}
      scrollSync={scrollSync}
      visibilityClassName={
        isSistersRoute
          ? shellSistersRightRail
          : isHelpContactRoute
            ? shellHelpContactRightRail
            : undefined
      }
      widthClassName={
        isSistersRoute
          ? shellSistersRightRailWidth
          : isHelpContactRoute
            ? shellHelpContactRightRailWidth
            : undefined
      }
    >
      {children}
    </RightRailScrollSlot>
  );
}