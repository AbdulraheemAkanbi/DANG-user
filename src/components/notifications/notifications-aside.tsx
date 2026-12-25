"use client";

import * as React from "react";

import { AsideWhoToFollow } from "@/components/app/aside-who-to-follow";
import { AsideSpacesNearYou } from "@/components/sisters/aside-spaces-near-you";

export const NotificationsAside = React.memo(function NotificationsAside() {
  return (
    <aside className="flex w-full flex-col gap-4 py-4">
      <AsideSpacesNearYou title="Spaces you can join" variant="anyone" />
      <AsideWhoToFollow />
    </aside>
  );
});