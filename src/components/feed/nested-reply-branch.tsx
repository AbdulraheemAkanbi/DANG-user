"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import {
  mergeThreadReplies,
  usePostThreadInfiniteQuery,
  type PostThreadSort,
} from "@/app/(app)/community/api-requests";
import { Button } from "@/components/ui/button";
import {
  NestedReplyBranch,
  ThreadReplyCard,
  type ThreadReplyData,
} from "@/components/profile/profile-reply-thread";
import type { Reply } from "@/lib/dummy-data";
import { filterDirectThreadReplies } from "@/lib/posts/reply-thread-utils";
import { cn } from "@/lib/utils";

export type ReplyToTarget = {
  id: string;
  name: string;
};

type NestedReplyBranchLoaderProps = {
  parentReply: Reply;
  sort: PostThreadSort;
  onReplyTo: (target: ReplyToTarget) => void;
};

export function NestedReplyBranchLoader({
  parentReply,
  sort,
  onReplyTo,
}: NestedReplyBranchLoaderProps) {
  const childHint = parentReply.repliesCount ?? 0;
  const [expanded, setExpanded] = React.useState(false);

  if (!expanded) {
    if (childHint <= 0) return null;
    const label =
      childHint === 1 ? "View 1 reply" : `View ${childHint} replies`;
    return (
      <button
        type="button"
        className="pl-[62px] text-left text-xs font-semibold text-primary-600 hover:text-primary-700 hover:underline sm:pl-[62px]"
        onClick={() => setExpanded(true)}
      >
        {label}
      </button>
    );
  }

  return (
    <ExpandedReplyThread
      parentReply={parentReply}
      sort={sort}
      onReplyTo={onReplyTo}
      onHide={() => setExpanded(false)}
    />
  );
}

function ExpandedReplyThread({
  parentReply,
  sort,
  onReplyTo,
  onHide,
}: NestedReplyBranchLoaderProps & { onHide: () => void }) {
  const threadQuery = usePostThreadInfiniteQuery(parentReply.id, sort);
  const merged = React.useMemo(
    () => mergeThreadReplies(threadQuery.data?.pages ?? []),
    [threadQuery.data?.pages],
  );
  const children = React.useMemo(
    () => filterDirectThreadReplies(merged, parentReply.id),
    [merged, parentReply.id],
  );

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        className="pl-[62px] text-left text-xs font-medium text-neutral-secondary hover:text-neutral-dark sm:pl-[62px]"
        onClick={onHide}
      >
        Hide replies
      </button>
      {threadQuery.isPending ? (
        <div
          className={cn(
            "relative flex items-center justify-center py-6 pl-[62px] text-neutral-placeholder",
          )}
        >
          <Loader2 className="size-6 animate-spin" aria-hidden />
          <span className="sr-only">Loading replies</span>
        </div>
      ) : null}

      {!threadQuery.isPending && children.length === 0 ? (
        <p className="pl-[62px] text-xs text-neutral-placeholder">
          No replies yet.
        </p>
      ) : null}

      {children.length > 0 ? (
        <NestedReplyBranch>
          {children.map((child) => (
            <li key={child.id} className="flex flex-col gap-2">
              <ThreadReplyCard
                reply={replyToThreadData(child)}
                onReply={() =>
                  onReplyTo({
                    id: child.id,
                    name: child.author.name.split(" ")[0] ?? child.author.name,
                  })
                }
              />
              <NestedReplyBranchLoader
                parentReply={child}
                sort={sort}
                onReplyTo={onReplyTo}
              />
            </li>
          ))}
        </NestedReplyBranch>
      ) : null}

      {threadQuery.hasNextPage ? (
        <div className="flex justify-center pl-[62px] pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            disabled={threadQuery.isFetchingNextPage}
            onClick={() => void threadQuery.fetchNextPage()}
          >
            {threadQuery.isFetchingNextPage ? "Loading…" : "Load more"}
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