import { Suspense } from "react";

import { SpaceCommunityPostPage } from "@/components/spaces/space-community-post-page";

type PageProps = { params: Promise<{ id: string; postId: string }> };

export default async function SpaceCommunityPostRoute({ params }: PageProps) {
  const { id, postId } = await params;
  return (
    <Suspense fallback={null}>
      <SpaceCommunityPostPage spaceId={id} postId={postId} />
    </Suspense>
  );
}