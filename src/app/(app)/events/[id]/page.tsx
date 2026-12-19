import { Suspense } from "react";

import { EventDetailView } from "@/components/events/event-detail-view";

type PageProps = { params: Promise<{ id: string }> };

export default async function EventDetailPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      <EventDetailView eventId={id} />
    </Suspense>
  );
}