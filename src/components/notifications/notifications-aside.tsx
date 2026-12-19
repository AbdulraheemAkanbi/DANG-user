"use client";

import * as React from "react";

import { AsideWhoToFollow } from "@/components/app/aside-who-to-follow";
import { AsideSpacesNearYou } from "@/components/sisters/aside-spaces-near-you";

export const NotificationsAside = React.memo(function NotificationsAside() {
  return (
    <aside className="hidden h-full w-[372px] shrink-0 flex-col gap-4 overflow-y-auto py-4 xl:flex">
      <AsideSpacesNearYou title="Spaces you can join" variant="anyone" />
      <AsideWhoToFollow />
    </aside>
  );
});