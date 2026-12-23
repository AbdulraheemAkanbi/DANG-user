import { Suspense } from "react";

import { EventLivePageClient } from "@/components/live-session/event-live-page-client";

type PageProps = { params: Promise<{ id: string }> };

export default async function EventLivePage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      <EventLivePageClient eventId={id} />
    </Suspense>
  );
}