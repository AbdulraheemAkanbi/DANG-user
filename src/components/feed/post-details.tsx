"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { PostCard } from "@/components/feed/post-card";
import { PostRepliesList } from "@/components/feed/post-replies-list";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MutualAvatars } from "@/components/sisters/mutual-avatars";
import {
  CURRENT_USER,
  FEED_POSTS,
  POST_REPLIES,
  type FeedPost,
  type Reply,
} from "@/lib/dummy-data";
import { cn } from "@/lib/utils";

type PostDetailsProps = {
  postId: string;
  embedded?: boolean;
};

export function PostDetails({ postId, embedded = false }: PostDetailsProps) {
  const post = React.useMemo(
    () => FEED_POSTS.find((p) => p.id === postId) ?? FEED_POSTS[0],
    [postId]
  );

  const [reply, setReply] = React.useState("");
  const [replies, setReplies] = React.useState<Reply[]>(POST_REPLIES);

  const canReply = reply.trim().length > 0;

  const handleReply = React.useCallback(() => {
    if (!canReply) return;
    const next: Reply = {
      id: `local-${Date.now()}`,
      author: CURRENT_USER,
      body: reply.trim(),
      timeAgo: "just now",
      likes: 0,
      isYou: true,
    };
    setReplies((prev) => [next, ...prev]);
    setReply("");
  }, [canReply, reply]);

  const repliesSummary = React.useMemo(() => {
    if (replies.length === 0) return undefined;
    const names = replies
      .slice(0, 2)
      .map((r) => r.author.name.split(" ")[0])
      .join(", ");
    const others = Math.max(0, post.replies - 2);
    if (others > 0) return `${names} and ${others} others replied`;
    return `${names} replied`;
  }, [post.replies, replies]);

  return (
    <div
      className={cn(
        "min-h-full bg-neutral-background pb-20 lg:pb-0",
        embedded && "bg-neutral-background"
      )}
    >
      {!embedded ? (
        <header className="sticky top-0 z-20 flex items-center gap-3 bg-neutral-background/95 px-1 py-3 backdrop-blur">
          <Link
            href="/home"
            className="inline-flex size-9 items-center justify-center rounded-full text-neutral-dark hover:bg-neutral-white"
            aria-label="Back to home"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <h1 className="text-base font-bold text-neutral-black">Post</h1>
        </header>
      ) : null}

      <section className="flex flex-col gap-2 py-4 sm:py-5">
        <article className="dang-surface overflow-hidden bg-neutral-white">
          <PostCard
            post={post}
            postHref={`/posts/${post.id}`}
            surface={false}
            layout="detail"
            showActionDivider
            beforeActions={<PostEngagementMeta post={post} />}
            footer={
              repliesSummary ? (
                <PostRepliesSummary text={repliesSummary} />
              ) : null
            }
          />
        </article>

        <article className="dang-surface bg-neutral-white px-4 py-4 sm:px-5">
          <form
            className="flex gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              handleReply();
            }}
          >
            <Avatar
              initials={CURRENT_USER.initials}
              color={CURRENT_USER.color}
              size="md"
              className="shrink-0"
            />
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <label className="sr-only" htmlFor="post-reply-input">
                Reply to {post.author.name}
              </label>
              <input
                id="post-reply-input"
                type="text"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder={`Reply to ${post.author.name.split(" ")[0]}…`}
                className="h-11 min-w-0 flex-1 rounded-full border border-neutral-border bg-neutral-white px-4 text-sm text-neutral-dark outline-none placeholder:text-neutral-placeholder focus:border-primary-400 focus:ring-2 focus:ring-primary-500/20"
              />
              <Button
                type="submit"
                variant="brand"
                size="sm"
                disabled={!canReply}
                className="h-11 shrink-0 rounded-full px-5"
              >
                Reply
              </Button>
            </div>
          </form>
        </article>

        <PostRepliesList
          replies={replies}
          rootPostId={postId}
          sort="recent"
          onSortChange={() => {}}
        />
      </section>
    </div>
  );
}

function PostEngagementMeta({ post }: { post: FeedPost }) {
  const viewsLabel =
    post.views != null ? post.views.toLocaleString() + " views" : null;

  return (
    <div className="mt-3 space-y-2">
      <p className="text-xs text-neutral-placeholder">
        {post.timeAgo} ago
        {viewsLabel ? ` · ${viewsLabel}` : null}
      </p>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-secondary">
        <Stat label="Likes" value={post.likes} />
        <Stat label="Replies" value={post.replies} />
        <Stat label="Reposts" value={post.reposts} />
        <Stat label="Bookmarks" value={post.saves} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <span>
      <span className="font-bold text-neutral-black">{value}</span> {label}
    </span>
  );
}

function PostRepliesSummary({ text }: { text: string }) {
  return (
    <div className="mt-3 flex items-center gap-2">
      <MutualAvatars count={Math.min(12, 3)} label={text} size="sm" />
    </div>
  );
}