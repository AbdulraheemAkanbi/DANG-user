"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";

import type { PostThreadSort } from "@/app/(app)/community/api-requests";
import {
  NestedReplyBranchLoader,
  type ReplyToTarget,
} from "@/components/feed/nested-reply-branch";
import {
  ThreadReplyCard,
  type ThreadReplyData,
} from "@/components/profile/profile-reply-thread";
import { Button } from "@/components/ui/button";
import type { Reply } from "@/lib/dummy-data";
import { filterDirectThreadReplies } from "@/lib/posts/reply-thread-utils";

const SORT_OPTIONS: { value: PostThreadSort; label: string }[] = [
  { value: "recent", label: "Most recent" },
  { value: "relevant", label: "Most relevant" },
];

type PostRepliesListProps = {
  replies: Reply[];
  rootPostId: string;
  /** Total on root post (API); falls back to loaded direct count. */
  rootReplyCount?: number;
  sort: PostThreadSort;
  onSortChange: (sort: PostThreadSort) => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onLoadMore?: () => void;
  onReplyTo?: (target: ReplyToTarget) => void;
};

export function PostRepliesList({
  replies,
  rootPostId,
  rootReplyCount,
  sort,
  onSortChange,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  onReplyTo,
}: PostRepliesListProps) {
  const topLevel = React.useMemo(
    () => filterDirectThreadReplies(replies, rootPostId),
    [replies, rootPostId],
  );

  const totalLabel = rootReplyCount ?? topLevel.length;
  if (topLevel.length === 0 && !rootReplyCount) return null;

  const relayReplyTo = onReplyTo ?? (() => {});

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3 px-1 pb-1">
        <h2 className="text-sm font-bold text-neutral-black">
          {totalLabel} replies
        </h2>
        <div className="relative shrink-0">
          <label className="sr-only" htmlFor="reply-sort">
            Sort replies
          </label>
          <select
            id="reply-sort"
            value={sort}
            onChange={(e) => onSortChange(e.target.value as PostThreadSort)}
            className="h-9 appearance-none rounded-full border border-neutral-border bg-neutral-white py-1.5 pl-3 pr-8 text-sm font-medium text-neutral-dark outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-500/20"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder"
            strokeWidth={2}
            aria-hidden
          />
        </div>
      </div>

      <ul className="flex flex-col gap-2">
        {topLevel.map((reply) => (
          <li key={reply.id} className="flex flex-col gap-2">
            <ThreadReplyCard
              reply={replyToThreadData(reply)}
              onReply={
                onReplyTo
                  ? () =>
                      onReplyTo({
                        id: reply.id,
                        name:
                          reply.author.name.split(" ")[0]
                          ?? reply.author.name,
                      })
                  : undefined
              }
            />
            <NestedReplyBranchLoader
              parentReply={reply}
              sort={sort}
              onReplyTo={relayReplyTo}
            />
          </li>
        ))}
      </ul>

      {hasNextPage ? (
        <div className="flex justify-center pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            disabled={isFetchingNextPage}
            onClick={() => onLoadMore?.()}
          >
            {isFetchingNextPage ? "Loading…" : "Load more replies"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function replyToThreadData(reply: Reply): ThreadReplyData {
  return {
    id: reply.id,
    authorId: reply.author.id,
    name: reply.author.name,
    handle: reply.author.handle,
    initials: reply.author.initials,
    color: reply.author.color,
    body: reply.body,
    timeAgo: reply.timeAgo,
    likes: reply.likes,
    isAuthor: reply.isAuthor,
    isYou: reply.isYou,
    mediaUrls: reply.mediaUrls,
    myReaction: reply.myReaction,
    repliesCount: reply.repliesCount,
  };
}