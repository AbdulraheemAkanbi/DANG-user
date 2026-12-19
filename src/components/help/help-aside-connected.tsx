"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

import {
  HelpContactAside,
  HelpMyRequestsCard,
  HelpTopicsAside,
} from "@/components/help/help-aside-panels";
import type { HelpTopicSlug } from "@/lib/help-data";

export function HelpAsideConnected() {
  const pathname = usePathname();

  const topicMatch = pathname.match(/^\/help\/topics\/([^/]+)/);
  const activeSlug = topicMatch?.[1] as HelpTopicSlug | undefined;
  const isContact = pathname.startsWith("/help/contact");

  if (isContact) {
    return (
      <aside className="hidden h-full w-[372px] shrink-0 flex-col overflow-y-auto py-4 xl:flex">
        <HelpContactAside />
      </aside>
    );
  }

  if (activeSlug) {
    return (
      <aside className="hidden h-full w-[372px] shrink-0 flex-col overflow-y-auto py-4 xl:flex">
        <HelpTopicsAside activeSlug={activeSlug} />
        <HelpMyRequestsCard />
      </aside>
    );
  }

  return null;
}