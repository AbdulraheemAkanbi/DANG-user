"use client";

import { useRouter } from "next/navigation";

import {
  subscriptionHubBadge,
  useMySubscriptionQuery,
} from "@/app/payments/api-requests/membership-billing";
import { useMemberSettingsQuery } from "@/app/(app)/settings/api-requests/member-settings";
import { useMemberLocationQuery } from "@/app/(app)/settings/api-requests/location";
import { useTwoFactorStatusQuery } from "@/app/(app)/settings/api-requests/two-factor";
import { LANGUAGE_API_TO_LABEL } from "@/lib/users/settings-normalize";
import { SettingsIdentityBanner } from "@/components/settings/settings-identity-banner";
import { NavRow } from "@/components/settings/settings-side-nav";
import {
  settingsHubGrid,
  settingsStickyNavColumn,
} from "@/lib/layout-breakpoints";
import {
  SETTINGS_ACCOUNT_ITEMS,
  SETTINGS_DANGER_ITEMS,
  SETTINGS_MEMBERSHIP_ITEMS,
  SETTINGS_PRIVACY_ITEMS,
  type SettingsSection,
} from "@/lib/settings-data";
import { cn } from "@/lib/utils";

export function SettingsHubView() {
  const router = useRouter();
  const { data: twoFactorStatus } = useTwoFactorStatusQuery();
  const { data: locationStatus } = useMemberLocationQuery();
  const { data: memberSettings } = useMemberSettingsQuery();
  const { data: subscription } = useMySubscriptionQuery();

  const open = (id: SettingsSection) => {
    router.push(`/settings?section=${id}`);
  };

  const privacyItems = SETTINGS_PRIVACY_ITEMS.map((item) => {
    if (item.id !== "sisters-location") return item;
    const on = locationStatus?.sharing;
    return {
      ...item,
      hubSubtitle: on ? "Sharing (approximate)" : "Not sharing",
      hubBadge: on
        ? { label: "On", className: "bg-emerald-50 text-emerald-700" }
        : { label: "Off", className: "bg-neutral-surface text-neutral-secondary" },
    };
  });

  const membershipItems = SETTINGS_MEMBERSHIP_ITEMS.map((item) => {
    if (item.id !== "subscription") return item;
    const badge = subscriptionHubBadge(subscription ?? null);
    return {
      ...item,
      hubSubtitle: subscription?.planName ?? item.hubSubtitle,
      hubBadge: badge,
    };
  });

  const accountItems = SETTINGS_ACCOUNT_ITEMS.map((item) => {
    if (item.id === "language" && memberSettings) {
      return {
        ...item,
        hubSubtitle:
          LANGUAGE_API_TO_LABEL[memberSettings.language] ?? item.hubSubtitle,
      };
    }
    if (item.id === "preferences" && memberSettings) {
      const vis =
        memberSettings.profileVisibility === "FOLLOWERS"
          ? "Followers only"
          : "All members";
      return {
        ...item,
        hubSubtitle: `${vis} · ${memberSettings.checkInReminder.toLowerCase()} check-ins`,
      };
    }
    if (item.id !== "two-factor") return item;
    const enabled = twoFactorStatus?.enabled;
    return {
      ...item,
      hubBadge: enabled
        ? {
            label: "On",
            className: "bg-emerald-50 text-emerald-700",
          }
        : {
            label: "Off",
            className: "bg-amber-50 text-amber-700",
          },
    };
  });

  return (
  <>
      <SettingsIdentityBanner />

      <div className={cn("mt-6", settingsHubGrid)}>
        <section
          className={cn(
            "dang-surface bg-neutral-white p-2 sm:p-3",
            settingsStickyNavColumn,
          )}
        >
          <p className="px-2 pt-1 text-[10px] font-bold uppercase tracking-wide text-neutral-placeholder">
            Account
          </p>
          <ul>
            {accountItems.map((item) => (
              <NavRow
                key={item.id}
                item={item}
                onSelect={() => open(item.id)}
                variant="hub"
              />
            ))}
          </ul>
        </section>

        <div className="flex min-w-0 flex-col gap-6">
          <section className="dang-surface bg-neutral-white p-2 sm:p-3">
            <p className="px-2 pt-1 text-[10px] font-bold uppercase tracking-wide text-neutral-placeholder">
              Membership
            </p>
            <ul>
              {membershipItems.map((item) => (
                <NavRow
                  key={item.id}
                  item={item}
                  onSelect={() => open(item.id)}
                  variant="hub"
                />
              ))}
            </ul>
          </section>

          <section className="dang-surface bg-neutral-white p-2 sm:p-3">
            <p className="px-2 pt-1 text-[10px] font-bold uppercase tracking-wide text-neutral-placeholder">
              Privacy & Security
            </p>
            <ul>
              {privacyItems.map((item) => (
                <NavRow
                  key={item.id}
                  item={item}
                  onSelect={() => open(item.id)}
                  variant="hub"
                />
              ))}
            </ul>
          </section>

          <section className="dang-surface bg-neutral-white p-2 sm:p-3">
            <p className="px-2 pt-1 text-[10px] font-bold uppercase tracking-wide text-neutral-placeholder">
              Danger Zone
            </p>
            <ul>
              {SETTINGS_DANGER_ITEMS.map((item) => (
                <NavRow
                  key={item.id}
                  item={item}
                  onSelect={() => open(item.id)}
                  variant="hub"
                />
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}