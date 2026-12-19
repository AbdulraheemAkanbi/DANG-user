import { Suspense } from "react";

import { EventsMainView } from "@/components/events/events-main-view";

export default function EventsPage() {
  return (
    <Suspense fallback={null}>
      <EventsMainView />
    </Suspense>
  );
}