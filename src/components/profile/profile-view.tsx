"use client";

import * as React from "react";

import { ProfileHeader } from "@/components/profile/profile-header";
import {
  ProfileTabFeed,
  type ProfileTabId,
} from "@/components/profile/profile-tab-feed";
import type { ProfileRecord } from "@/lib/profile-data";
import {
  isProfileTabIdForViewer,
  profileTabLabel,
  profileTabsForViewer,
} from "@/lib/profile/profile-tabs";
import { cn } from "@/lib/utils";

type ProfileViewProps = {
  profile: ProfileRecord;
  isSelf: boolean;
  viewerUserId?: string | null;
  /** Logged-in hub at `/profile` */
  showHubChrome?: boolean;
};

export function ProfileView({
  profile,
  isSelf,
  viewerUserId,
  showHubChrome = false,
}: ProfileViewProps) {
  const tabs = profileTabsForViewer(isSelf);
  const [tab, setTab] = React.useState<ProfileTabId>("posts");

  React.useEffect(() => {
    setTab("posts");
  }, [profile.id, isSelf]);

  React.useEffect(() => {
    if (!isProfileTabIdForViewer(tab, isSelf)) {
      setTab("posts");
    }
  }, [tab, isSelf]);

  const tabStickyTop = showHubChrome ? "top-0" : "top-[53px]";

  return (
    <div className="min-h-full w-full bg-neutral-background pb-20 lg:pb-0">
      {showHubChrome ? (
        <header className="px-1 pt-2">
          <h1 className="text-2xl font-bold text-neutral-black">Profile</h1>
          <p className="mt-1 text-sm text-neutral-secondary mb-6">
            Manage your personal information, public profile, and account
            settings.
          </p>
        </header>
      ) : null}

      <ProfileHeader
        profile={profile}
        isSelf={isSelf}
        viewerUserId={viewerUserId}
        hubChrome={showHubChrome}
      />
      <ProfileTabBar
        tabs={tabs}
        tab={tab}
        tabStickyTop={tabStickyTop}
        onTabChange={setTab}
      />
      <ProfileTabFeed profile={profile} tab={tab} isSelf={isSelf} />
    </div>
  );
}

function ProfileTabBar({
  tabs,
  tab,
  tabStickyTop,
  onTabChange,
}: {
  tabs: readonly ProfileTabId[];
  tab: ProfileTabId;
  tabStickyTop: string;
  onTabChange: (t: ProfileTabId) => void;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "sticky z-10 flex w-full border-b border-neutral-border/60 bg-neutral-background/95 backdrop-blur",
        tabStickyTop,
      )}
    >
      {tabs.map((item) => {
        const active = tab === item;
        const label = profileTabLabel(item);
        return (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onTabChange(item)}
            className={cn(
              "relative flex-1 py-3 text-center text-sm font-medium transition-colors",
              active
                ? "font-bold text-neutral-black"
                : "text-neutral-placeholder hover:text-neutral-dark",
            )}
          >
            {label}
            {active ? (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-primary-500" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}