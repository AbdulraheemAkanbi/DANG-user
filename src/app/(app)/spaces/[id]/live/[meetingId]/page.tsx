import { Suspense } from "react";

import { SpaceLivePageClient } from "@/components/live-session/space-live-page-client";

type PageProps = {
  params: Promise<{ id: string; meetingId: string }>;
};

export default async function SpaceLivePage({ params }: PageProps) {
  const { id, meetingId } = await params;
  return (
    <Suspense fallback={null}>
      <SpaceLivePageClient spaceId={id} meetingEventId={meetingId} />
    </Suspense>
  );
}