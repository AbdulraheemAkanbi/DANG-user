"use client";

import { settingsSectionLabel, type SettingsSection } from "@/lib/settings-data";

type SettingsSectionMobileHeadingProps = {
  section: SettingsSection;
};

export function SettingsSectionMobileHeading({
  section,
}: SettingsSectionMobileHeadingProps) {
  return (
    <h2 className="min-w-0 flex-1 pt-1.5 text-lg font-bold leading-tight text-neutral-black">
      {settingsSectionLabel(section)}
    </h2>
  );
}