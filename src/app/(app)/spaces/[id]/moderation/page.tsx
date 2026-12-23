import { Suspense } from "react";

import { SpaceModerationRoute } from "@/components/spaces/moderator/space-moderation-route";

type PageProps = { params: Promise<{ id: string }> };

export default async function SpaceModerationPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      <SpaceModerationRoute spaceId={id} />
    </Suspense>
  );
}