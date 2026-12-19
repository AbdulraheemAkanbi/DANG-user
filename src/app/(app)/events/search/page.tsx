import { Suspense } from "react";

import { EventsSearchView } from "@/components/events/events-search-view";

export default function EventsSearchPage() {
  return (
    <Suspense fallback={null}>
      <EventsSearchView />
    </Suspense>
  );
}