"use client";

import * as React from "react";
import Link from "next/link";

import { PostMediaGallery } from "@/components/feed/post-media-gallery";
import { PostReactionControl } from "@/components/feed/post-reaction-control";
import { PostCard } from "@/components/feed/post-card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MutualAvatars } from "@/components/sisters/mutual-avatars";
import type { ProfileReplyThread, ProfileThreadReply } from "@/lib/profile-data";
import { useAuthSession } from "@/app/signin/request";
import {
  authorProfilePath,
  profileViewerFromSession,
} from "@/lib/profile-routes";
import { cn } from "@/lib/utils";

export type ThreadReplyData = ProfileThreadReply & {
  authorId?: string;
  isAuthor?: boolean;
  isYou?: boolean;
  mediaUrls?: string[];
};

/** Replies to a parent post on profile — shifted under post avatar column. */
export function ThreadRepliesColumn({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative pl-[84px]">
      <span
        className="absolute left-[52px] top-0 bottom-2 w-px bg-neutral-border"
        aria-hidden
      />
      <ul className="flex flex-col gap-2">{children}</ul>
    </div>
  );
}

/** Reply-to-reply on post details — line + indent aligned to parent card content. */
export function NestedReplyBranch({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative pl-[62px]">
      <span
        className="absolute left-[34px] top-0 bottom-2 w-px bg-neutral-border"
        aria-hidden
      />
      <ul className="flex flex-col gap-2">{children}</ul>
    </div>
  );
}
type ProfileReplyThreadViewProps = {
  thread: ProfileReplyThread;
};

export const ProfileReplyThreadView = React.memo(function ProfileReplyThreadView({
  thread,
}: ProfileReplyThreadViewProps) {
  return (
    <section className="flex flex-col gap-2">
      <article className="dang-surface overflow-hidden bg-neutral-white">
        <PostCard
          post={thread.parent}
          surface={false}
          showActionDivider
          showReplyPreview={false}
          footer={<ThreadReplySummary text={thread.repliesSummary} />}
        />
      </article>

      <ThreadRepliesColumn>
        {thread.replies.map((reply) => (
          <li key={reply.id}>
            <ThreadReplyCard reply={reply} />
          </li>
        ))}
      </ThreadRepliesColumn>
    </section>
  );
});

function ThreadReplySummary({ text }: { text: string }) {
  return (
    <div className="mt-3 flex items-center gap-2">
      <MutualAvatars count={12} label={text} size="sm" />
    </div>
  );
}

export const ThreadReplyCard = React.memo(function ThreadReplyCard({
  reply,
  onReply,
}: {
  reply: ThreadReplyData;
  onReply?: () => void;
}) {
  const sister = {
    id: reply.authorId ?? reply.id,
    name: reply.name,
    handle: reply.handle,
    role: "",
    location: "",
    initials: reply.initials,
    color: reply.color,
  };

  const { data: session } = useAuthSession();
  const viewer = profileViewerFromSession(session);
  const profileHref = reply.isYou
    ? "/profile"
    : authorProfilePath(sister, viewer);

  const justPosted =
    reply.isYou &&
    (reply.timeAgo === "just now" || reply.timeAgo === "now");

  return (
    <article
      className={cn(
        "dang-surface p-3 sm:p-4",
        justPosted
          ? "border-2 border-primary-300 bg-primary-50/50"
          : "bg-neutral-white"
      )}
    >
      <div className="flex gap-2.5">
        <Link href={profileHref} className="shrink-0">
          <Avatar initials={reply.initials} color={reply.color} size="sm" className="size-9 text-xs" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <Link
              href={profileHref}
              className="text-sm font-semibold text-neutral-black hover:underline"
            >
              {reply.name}
            </Link>
            {reply.isAuthor ? (
              <Badge variant="brand" className="text-[10px]">
                Author
              </Badge>
            ) : null}
            {reply.isYou ? (
              <Badge className="bg-neutral-surface text-[10px] text-neutral-secondary">
                You
              </Badge>
            ) : null}
            <span className="text-xs text-neutral-placeholder">{reply.handle}</span>
            <span className="text-xs text-neutral-muted">·</span>
            <span className="text-xs text-neutral-placeholder">{reply.timeAgo}</span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-dark">{reply.body}</p>
          <PostMediaGallery
            urls={reply.mediaUrls ?? []}
            className="mt-2"
            sizes="(max-width: 768px) 85vw, 360px"
          />
          <div className="mt-2 flex items-center justify-between gap-2 text-neutral-placeholder">
            <div className="flex items-center gap-3">
              <PostReactionControl
                post={{
                  id: reply.id,
                  likes: reply.likes,
                  myReaction: reply.myReaction ?? null,
                }}
                countLabel={String(reply.likes)}
                detail
                className="px-1 py-0.5"
                inactiveClassName="text-neutral-placeholder"
              />
              <button
                type="button"
                className="text-xs font-medium text-neutral-secondary hover:text-neutral-dark disabled:cursor-default disabled:opacity-50"
                disabled={!onReply}
                onClick={() => onReply?.()}
              >
                Reply
              </button>
            </div>
            {justPosted ? (
              <span className="text-xs font-medium text-primary-500">Posted just now</span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
});