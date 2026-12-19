import { Suspense } from "react";

import { EventReservePageClient } from "@/components/events/event-reserve-page-client";

type PageProps = { params: Promise<{ id: string }> };

export default async function EventReservePage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      <EventReservePageClient eventId={id} />
    </Suspense>
  );
}