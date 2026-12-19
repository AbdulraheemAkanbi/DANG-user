import { Suspense } from "react";

import { SettingsMainView } from "@/components/settings/settings-main-view";

export default function SettingsPage() {
  return (
    <Suspense fallback={null}>
      <SettingsMainView />
    </Suspense>
  );
}