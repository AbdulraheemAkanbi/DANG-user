import { Suspense } from "react";

import { FeedPostPage } from "@/components/feed/feed-post-page";

type PageProps = { params: Promise<{ id: string }> };

export default async function PostPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      <FeedPostPage postId={id} />
    </Suspense>
  );
}