"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { SettingsHubView } from "@/components/settings/settings-hub-view";
import { SettingsPageHeader } from "@/components/settings/settings-page-header";
import { SettingsPanel } from "@/components/settings/settings-panels";
import { SettingsSideNav } from "@/components/settings/settings-side-nav";
import {
  parseDeleteStep,
  parseSettingsSection,
  type SettingsSection,
} from "@/lib/settings-data";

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
    <div className="w-full max-w-[1100px] px-4 pb-10 pt-2 sm:px-6">
      <SettingsPageHeader backHref={isHub ? "/profile" : "/settings"} />

      {isHub ? (
        <SettingsHubView />
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-start">
          <SettingsSideNav active={section} onSelect={setSection} />
          <section className="dang-surface min-w-0 bg-neutral-white p-5 sm:p-6">
            <SettingsPanel section={section} deleteStep={deleteStep} />
          </section>
        </div>
      )}
    </div>
  );
}