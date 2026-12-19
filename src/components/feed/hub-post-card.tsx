"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Video } from "lucide-react";

import type { FeedPost } from "@/lib/dummy-data";
import {
  hubContentTypeLabel,
  hubPostCoverUrl,
  hubPostMetaLabel,
  hubPostShowVideoIcon,
  hubPostTitle,
  hubPostTypeBadge,
} from "@/lib/posts/hub-display";
import { sisterCoverClassForId } from "@/lib/sisters/cover-gradients";
import { cn } from "@/lib/utils";

type HubPostCardProps = {
  post: FeedPost;
  className?: string;
};

export const HubPostCard = React.memo(function HubPostCard({
  post,
  className,
}: HubPostCardProps) {
  const typeLabel = hubContentTypeLabel(post.contentType);
  const badge = hubPostTypeBadge(post);
  const cover = hubPostCoverUrl(post);
  const coverGradient = sisterCoverClassForId(post.id);

  return (
    <Link
      href={`/posts/${post.id}`}
      className={cn(
        "dang-surface block min-w-0 overflow-hidden bg-neutral-white transition-opacity hover:opacity-95",
        className,
      )}
    >
      <div className="relative flex h-[100px] items-start justify-between overflow-hidden p-3 text-white">
        {cover ? (
          <>
            <Image
              src={cover}
              alt=""
              fill
              className="object-cover"
              sizes="212px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/25" />
          </>
        ) : (
          <>
            <div
              className={cn("absolute inset-0", coverGradient)}
              aria-hidden
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/15 to-transparent" />
          </>
        )}
        <div className="relative z-[1] flex w-full items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide backdrop-blur-sm">
              {typeLabel}
              {badge ? (
                <span className="font-normal opacity-90"> • {badge}</span>
              ) : null}
            </span>
          </div>
          {hubPostShowVideoIcon(post) ? (
            <Video
              className="size-5 shrink-0 text-white/90"
              strokeWidth={1.75}
              aria-hidden
            />
          ) : null}
        </div>
      </div>
      <div className="p-3">
        <p className="text-[11px] font-medium text-primary-500">
          {post.author.name}
        </p>
        <h4 className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug text-neutral-black">
          {hubPostTitle(post)}
        </h4>
        <span className="mt-2.5 inline-flex rounded-full border border-neutral-border px-2.5 py-1 text-[11px] text-neutral-secondary">
          {hubPostMetaLabel(post)}
        </span>
      </div>
    </Link>
  );
});