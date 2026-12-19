"use client";

import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { CommunityPostDetails } from "@/components/community/community-post-details";
import {
  SmartBackButton,
  smartBackIconButtonClass,
} from "@/lib/navigation/smart-back";

/** Home / profile / generic post thread — global app aside only, no space rail. */
export function FeedPostPage({ postId }: { postId: string }) {
  const searchParams = useSearchParams();
  const from = searchParams.get("from");

  return (
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-20 flex items-center gap-2 bg-neutral-background/95 px-1 py-3 backdrop-blur">
        <SmartBackButton
          fallback="/home"
          explicitHref={from}
          className={smartBackIconButtonClass}
          aria-label="Go back"
        >
          <ArrowLeft className="size-5" />
        </SmartBackButton>
        <span className="text-sm font-bold text-neutral-black">Post</span>
      </header>
      <CommunityPostDetails
        postId={postId}
        postHref={`/posts/${postId}`}
      />
    </div>
  );
}