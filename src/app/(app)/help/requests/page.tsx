import { Suspense } from "react";

import { HelpRequestsView } from "@/components/help/help-requests-view";

export default function HelpRequestsPage() {
  return (
    <Suspense fallback={null}>
      <HelpRequestsView />
    </Suspense>
  );
}