"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { SettingsHubView } from "@/components/settings/settings-hub-view";
import { SettingsPageHeader } from "@/components/settings/settings-page-header";
import { SettingsPanel } from "@/components/settings/settings-panels";
import { SettingsSectionMobileBack } from "@/components/settings/settings-section-mobile-back";
import { SettingsSectionMobileHeading } from "@/components/settings/settings-section-mobile-heading";
import { SettingsSideNav } from "@/components/settings/settings-side-nav";
import {
  settingsPageBackWhenSection,
  settingsSectionPanelBody,
  settingsSectionSplit,
  settingsSideNavDesktop,
} from "@/lib/layout-breakpoints";
import {
  parseDeleteStep,
  parseSettingsSection,
  type SettingsSection,
} from "@/lib/settings-data";
import { cn } from "@/lib/utils";

export function SettingsMainView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const section = parseSettingsSection(searchParams.get("section"));
  const deleteStep = parseDeleteStep(searchParams.get("step"));
  const isHub = section === null;

  const setSection = (id: SettingsSection) => {
    const next = new URLSearchParams();
    next.set("section", id);
    if (id === "delete-account") {
      next.set("step", "confirm");
    }
    router.push(`/settings?${next.toString()}`);
  };

  return (
    <div className="w-full max-w-[1100px] pb-10 pt-2">
      <SettingsPageHeader
        backHref={isHub ? "/profile" : "/settings"}
        backClassName={!isHub ? settingsPageBackWhenSection : undefined}
      />

      {isHub ? (
        <SettingsHubView />
      ) : (
        <div className={cn("mt-6", settingsSectionSplit)}>
          <SettingsSideNav
            active={section}
            onSelect={setSection}
            className={settingsSideNavDesktop}
          />
          <section className="dang-surface min-w-0 bg-neutral-white p-4 sm:p-6">
            <div className="mb-3 flex items-start gap-3 min-[1001px]:hidden">
              <SettingsSectionMobileBack />
              <SettingsSectionMobileHeading section={section} />
            </div>
            <div className={settingsSectionPanelBody}>
              <SettingsPanel section={section} deleteStep={deleteStep} />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}