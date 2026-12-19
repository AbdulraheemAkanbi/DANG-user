import { Suspense } from "react";

import { SpaceDetailRoute } from "@/components/spaces/space-detail-route";

type PageProps = { params: Promise<{ id: string }> };

export default async function SpaceDetailPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      <SpaceDetailRoute spaceId={id} />
    </Suspense>
  );
}