import { Suspense } from "react";

import { LifestyleTesterStatusView } from "@/components/lifestyle/lifestyle-tester-status-view";

export default function LifestyleTesterStatusPage() {
  return (
    <Suspense fallback={null}>
      <LifestyleTesterStatusView />
    </Suspense>
  );
}