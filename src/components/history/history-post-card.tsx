"use client";

import * as React from "react";
import Link from "next/link";
import { Bookmark, Heart, MessageSquare, Play, Repeat2, Share } from "lucide-react";

import { HistoryPostMenu } from "@/components/history/history-post-menu";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MarketingThumbnail } from "@/components/ui/marketing-thumbnail";
import type { HistoryFeedItem, HistoryTabId } from "@/lib/history-data";
import { getAvatarImageSrc } from "@/lib/marketing-images";
import { useAuthSession } from "@/app/signin/request";
import {
  authorProfilePath,
  profileViewerFromSession,
} from "@/lib/profile-routes";
import { cn } from "@/lib/utils";

type HistoryPostCardProps = {
  item: HistoryFeedItem;
  tab: HistoryTabId;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: () => void;
};

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

export function HistoryPostCard({
  item,
  tab,
  selectable = false,
  selected = false,
  onToggleSelect,
}: HistoryPostCardProps) {
  const { data: session } = useAuthSession();
  const viewer = profileViewerFromSession(session);
  const { post } = item;
  const href = `/posts/${post.id}`;
  const profileHref = post.anonymous
    ? href
    : authorProfilePath(post.author, viewer);
  const bookmarkActive = tab === "bookmarks";
  const heartActive = tab === "likes";

  return (
    <article className="dang-surface bg-neutral-white px-4 py-4 sm:px-5">
      <div className="flex items-start gap-3">
        {selectable ? (
          <button
            type="button"
            onClick={onToggleSelect}
            className="mt-1 shrink-0"
            aria-label={selected ? "Deselect" : "Select"}
          >
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded border-2 transition-colors",
                selected
                  ? "border-primary-500 bg-primary-500 text-white"
                  : "border-neutral-border bg-neutral-white"
              )}
            >
              {selected ? (
                <span className="text-[10px] font-bold">✓</span>
              ) : null}
            </span>
          </button>
        ) : null}
        <Link href={profileHref} className="shrink-0">
          <Avatar
            initials={post.author.initials}
            color={post.author.color}
            src={
              post.author.avatarSrc ?? getAvatarImageSrc(post.author.id)
            }
            size="md"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                <Link
                  href={profileHref}
                  className="truncate text-sm font-semibold text-neutral-black hover:underline"
                >
                  {post.author.name}
                </Link>
              </div>
              <p className="mt-0.5 truncate text-xs text-neutral-placeholder">
                {post.author.handle}
                {post.timeAgo ? (
                  <>
                    <span className="text-neutral-muted"> · </span>
                    {post.timeAgo}
                  </>
                ) : null}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-neutral-surface px-2 py-1 text-[10px] font-medium text-neutral-secondary sm:text-xs">
                {tab === "likes" ? (
                  <Heart className="size-3 fill-secondary-500 text-secondary-500" />
                ) : tab === "videos" ? null : (
                  <Bookmark className="size-3 text-neutral-placeholder" />
                )}
                {item.historyLabel}
              </span>
              <HistoryPostMenu tab={tab} authorName={post.author.name} />
            </div>
          </div>
        </div>
      </div>

      <Link href={href} className="mt-2 block w-full">
        <p className="text-sm leading-relaxed text-neutral-dark">{post.body}</p>
        {post.tags.length ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="brand">
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}
        {item.hasVideo ? (
          <div className="relative mt-3 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#2D3748] via-[#1A202C] to-[#0F1419]">
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                <Play className="size-6 fill-white text-white" />
              </span>
            </span>
            {item.videoDuration ? (
              <span className="absolute bottom-2 left-2 rounded-md bg-black/70 px-2 py-0.5 text-xs font-medium text-white">
                {item.videoDuration}
              </span>
            ) : null}
          </div>
        ) : post.hasMedia ? (
          <MarketingThumbnail
            seed={`history-post-${post.id}`}
            className="mt-3 aspect-[16/9] w-full rounded-2xl"
            sizes="600px"
          />
        ) : null}
      </Link>

      <div className="mt-3 flex w-full items-center justify-between gap-2 text-neutral-placeholder">
        <Action
          icon={MessageSquare}
          label={formatCount(post.replies)}
          href={href}
        />
        <Action icon={Repeat2} label={formatCount(post.reposts)} />
        <Action
          icon={Heart}
          label={formatCount(post.likes)}
          active={heartActive}
        />
        <Action
          icon={Bookmark}
          label={formatCount(post.saves)}
          active={bookmarkActive}
        />
        <Action icon={Share} label="" className="hidden sm:inline-flex" />
      </div>
    </article>
  );
}

function Action({
  icon: Icon,
  label,
  href,
  active,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href?: string;
  active?: boolean;
  className?: string;
}) {
  const classes = cn(
    "inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors hover:bg-neutral-surface hover:text-neutral-dark",
    active ? "text-primary-500" : "text-neutral-placeholder",
    className
  );
  const content = (
    <>
      <Icon className={cn("size-4", active && "fill-primary-500")} />
      {label ? <span className="text-xs">{label}</span> : null}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" className={classes}>
      {content}
    </button>
  );
}