"use client";

import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { CommunityPostDetails } from "@/components/community/community-post-details";
import { SpaceAboutAsideRoute } from "@/components/spaces/space-about-aside-route";
import { SpacePostHeaderSubtitle } from "@/components/spaces/space-post-header-subtitle";
import {
  SmartBackButton,
  smartBackIconButtonClass,
} from "@/lib/navigation/smart-back";

export function SpaceCommunityPostPage({
  spaceId,
  postId,
}: {
  spaceId: string;
  postId: string;
}) {
  const searchParams = useSearchParams();
  const from = searchParams.get("from");

  return (
    <div className="flex min-h-full w-full gap-9">
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-2 bg-neutral-background/95 px-3 py-3 backdrop-blur">
          <SmartBackButton
            fallback={`/spaces/${spaceId}`}
            explicitHref={from}
            className={smartBackIconButtonClass}
            aria-label="Go back"
          >
            <ArrowLeft className="size-5" />
          </SmartBackButton>
          <span className="min-w-0 text-sm font-medium text-neutral-dark">
            Community post
            <SpacePostHeaderSubtitle spaceId={spaceId} />
          </span>
        </header>
        <CommunityPostDetails
          postId={postId}
          postHref={`/spaces/${spaceId}/posts/${postId}`}
        />
      </div>
      <SpaceAboutAsideRoute spaceId={spaceId} />
    </div>
  );
}