"use client";

import * as React from "react";
import { FileQuestion, MessageSquare } from "lucide-react";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  mergeThreadReplies,
  usePostThreadInfiniteQuery,
  type PostThreadSort,
} from "@/app/(app)/community/api-requests";
import { useCreatePostMutation } from "@/app/(app)/home/api-requests/posts";
import { useRecordPostViewMutation } from "@/app/(app)/home/api-requests/posts/actions";
import { useAuthSession } from "@/app/signin/request";
import { FEED_POST } from "@/constant/api-constant";
import { PostCard } from "@/components/feed/post-card";
import type { ReplyToTarget } from "@/components/feed/nested-reply-branch";
import { PostRepliesList } from "@/components/feed/post-replies-list";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { PostThreadSkeleton, RepliesSkeleton } from "@/components/ui/content-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { MutualAvatars } from "@/components/sisters/mutual-avatars";
import { getApiErrorMessage, handleApiError } from "@/lib/api-error";
import type { FeedPost, Reply } from "@/lib/dummy-data";
import type { PostThreadPage } from "@/lib/posts/thread-normalize";
import { sessionMemberDisplay } from "@/lib/users/session-display";

type CommunityPostDetailsProps = {
  postId: string;
  postHref?: string;
};

function buildOptimisticReply(
  parentId: string,
  body: string,
  session: ReturnType<typeof useAuthSession>["data"],
): Reply | null {
  if (!session?.id) return null;
  const me = sessionMemberDisplay(session);
  const handle = me.handle.startsWith("@") ? me.handle : `@${me.handle}`;
  return {
    id: `optimistic-${Date.now()}`,
    author: {
      id: session.id,
      name: me.name,
      handle,
      role: "",
      location: "",
      initials: me.initials,
      color: "#817CE6",
      avatarSrc: me.avatarUrl,
    },
    body,
    timeAgo: "just now",
    likes: 0,
    parentId,
    isYou: true,
  };
}

function prependReplyToThreadCache(
  queryClient: ReturnType<typeof useQueryClient>,
  threadAnchorId: string,
  sort: PostThreadSort,
  reply: Reply,
  options?: { incrementRootPostReplies?: boolean },
) {
  queryClient.setQueryData<InfiniteData<PostThreadPage>>(
    [FEED_POST, threadAnchorId, "thread", sort],
    (old) => {
      if (!old?.pages?.length) return old;
      const pages = old.pages.map((page, index) => {
        if (index !== 0) return page;
        const post =
          options?.incrementRootPostReplies && page.post
            ? { ...page.post, replies: page.post.replies + 1 }
            : page.post;
        return {
          ...page,
          post,
          replies: [
            reply,
            ...page.replies.filter((r) => r.id !== reply.id),
          ],
        };
      });
      return { ...old, pages };
    },
  );
}

function bumpReplyChildCountInThread(
  queryClient: ReturnType<typeof useQueryClient>,
  rootPostId: string,
  sort: PostThreadSort,
  parentReplyId: string,
) {
  queryClient.setQueryData<InfiniteData<PostThreadPage>>(
    [FEED_POST, rootPostId, "thread", sort],
    (old) => {
      if (!old?.pages?.length) return old;
      const pages = old.pages.map((page) => ({
        ...page,
        replies: page.replies.map((r) =>
          r.id === parentReplyId
            ? { ...r, repliesCount: (r.repliesCount ?? 0) + 1 }
            : r,
        ),
      }));
      return { ...old, pages };
    },
  );
}

export function CommunityPostDetails({
  postId,
  postHref: postHrefProp,
}: CommunityPostDetailsProps) {
  const [sort, setSort] = React.useState<PostThreadSort>("recent");
  const threadQuery = usePostThreadInfiniteQuery(postId, sort);
  const createReply = useCreatePostMutation();
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const me = sessionMemberDisplay(session);

  const [reply, setReply] = React.useState("");
  const [replyingTo, setReplyingTo] = React.useState<ReplyToTarget | null>(
    null,
  );
  const replyInputRef = React.useRef<HTMLInputElement>(null);

  const post = threadQuery.data?.pages[0]?.post;
  const replies = React.useMemo(
    () => mergeThreadReplies(threadQuery.data?.pages ?? []),
    [threadQuery.data?.pages],
  );

  const recordView = useRecordPostViewMutation(postId);
  const viewRecorded = React.useRef(false);

  React.useEffect(() => {
    if (!post || viewRecorded.current) return;
    viewRecorded.current = true;
    recordView.mutate();
  }, [post, recordView]);

  const postHref = postHrefProp ?? `/posts/${postId}`;
  const canReply = reply.trim().length > 0 && !createReply.isPending;

  const loadingMore = threadQuery.isFetchingNextPage;
  const sortReload =
    threadQuery.isFetching && !threadQuery.isPending && !loadingMore;

  const parentIdForReply = replyingTo?.id ?? postId;
  const isNestedReply = parentIdForReply !== postId;

  const handleReplyTo = React.useCallback((target: ReplyToTarget) => {
    setReplyingTo(target);
    requestAnimationFrame(() => replyInputRef.current?.focus());
  }, []);

  const handleReply = React.useCallback(async () => {
    if (!canReply) return;
    const text = reply.trim();
    const parentId = parentIdForReply;
    const optimistic = buildOptimisticReply(parentId, text, session);
    if (optimistic) {
      prependReplyToThreadCache(queryClient, parentId, sort, optimistic, {
        incrementRootPostReplies: parentId === postId,
      });
      if (parentId !== postId && replies.some((r) => r.id === parentId)) {
        bumpReplyChildCountInThread(queryClient, postId, sort, parentId);
      }
    }
    setReply("");
    setReplyingTo(null);
    try {
      await createReply.mutateAsync({
        body: text,
        contentType: "TEXT",
        parentId,
        spaceId: post?.spaceId,
      });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [FEED_POST, parentId, "thread", sort],
        }),
        queryClient.invalidateQueries({
          queryKey: [FEED_POST, postId, "thread", sort],
        }),
      ]);
      toast.success("Reply posted");
    } catch (error) {
      if (optimistic) {
        void threadQuery.refetch();
        if (isNestedReply) {
          void queryClient.invalidateQueries({
            queryKey: [FEED_POST, parentId, "thread", sort],
          });
        }
      }
      handleApiError(error, { fallback: "Could not post reply." });
    }
  }, [
    canReply,
    createReply,
    parentIdForReply,
    replies,
    post?.spaceId,
    postId,
    queryClient,
    reply,
    replyingTo,
    session,
    sort,
    threadQuery,
  ]);

  const repliesSummary = React.useMemo(() => {
    if (!post || post.replies <= 0) return undefined;
    const names = replies
      .slice(0, 2)
      .map((r) => r.author.name.split(" ")[0])
      .join(", ");
    const others = Math.max(0, post.replies - 2);
    if (others > 0 && names) return `${names} and ${others} others replied`;
    if (names) return `${names} replied`;
    return `${post.replies} replies`;
  }, [post, replies]);

  if (threadQuery.isPending) {
    return <PostThreadSkeleton />;
  }

  if (threadQuery.isError || !post) {
    return (
      <div className="px-3 py-8 sm:px-4 sm:py-12">
        <EmptyState
          icon={FileQuestion}
          title="Could not load this post"
          description={
            threadQuery.isError
              ? getApiErrorMessage(threadQuery.error, "Try again in a moment.")
              : "This post may have been removed or is no longer available."
          }
          iconClassName="text-error"
          iconWrapClassName="bg-secondary-50"
        />
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-2 ">
      <article className="dang-surface overflow-hidden bg-neutral-white">
        <PostCard
          post={post}
          postHref={postHref}
          spaceId={post.spaceId}
          surface={false}
          layout="detail"
          showActionDivider
          showReplyPreview={false}
          beforeActions={<PostEngagementMeta post={post} />}
          footer={
            repliesSummary ? (
              <PostRepliesSummary text={repliesSummary} />
            ) : null
          }
        />
      </article>

      <article className="dang-surface bg-neutral-white px-4 py-4 sm:px-5">
        {replyingTo ? (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-neutral-surface px-3 py-2 text-sm">
            <span className="text-neutral-secondary">
              Replying to{" "}
              <span className="font-semibold text-neutral-dark">
                {replyingTo.name}
              </span>
            </span>
            <button
              type="button"
              className="shrink-0 text-xs font-medium text-primary-600 hover:underline"
              onClick={() => setReplyingTo(null)}
            >
              Cancel
            </button>
          </div>
        ) : null}
        <form
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
          onSubmit={(e) => {
            e.preventDefault();
            void handleReply();
          }}
        >
          <Avatar
            initials={me.initials}
            src={me.avatarUrl}
            size="md"
            className="hidden shrink-0 self-center sm:block"
          />
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Avatar
              initials={me.initials}
              src={me.avatarUrl}
              size="md"
              className="shrink-0 self-center sm:hidden"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <label className="sr-only" htmlFor="community-post-reply">
                Post your reply
              </label>
              <input
                ref={replyInputRef}
                id="community-post-reply"
                type="text"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder={
                  replyingTo
                    ? `Reply to ${replyingTo.name}…`
                    : "Post your reply"
                }
                className="h-11 min-w-0 flex-1 rounded-full border border-neutral-border bg-neutral-white px-4 text-sm text-neutral-dark outline-none placeholder:text-neutral-placeholder focus:border-primary-400 focus:ring-2 focus:ring-primary-500/20"
              />
              <Button
                type="submit"
                variant="brand"
                size="sm"
                disabled={!canReply}
                className="h-11 w-full shrink-0 rounded-full px-5 sm:w-auto"
              >
                Reply
              </Button>
            </div>
          </div>
        </form>
      </article>

      {sortReload ? <RepliesSkeleton rows={2} /> : null}

      {!sortReload && replies.length === 0 ? (
        <EmptyState
          compact
          icon={MessageSquare}
          title="No replies yet"
          description="Be the first to share your thoughts on this post."
        />
      ) : null}

      {!sortReload && replies.length > 0 ? (
        <PostRepliesList
          replies={replies}
          rootPostId={postId}
          rootReplyCount={post.replies}
          sort={sort}
          onSortChange={setSort}
          hasNextPage={threadQuery.hasNextPage}
          isFetchingNextPage={loadingMore}
          onLoadMore={() => void threadQuery.fetchNextPage()}
          onReplyTo={handleReplyTo}
        />
      ) : null}
    </section>
  );
}

function PostEngagementMeta({ post }: { post: FeedPost }) {
  const viewsLabel =
    post.views != null ? `${post.views.toLocaleString()} Views` : null;

  return (
    <div className="mt-3 space-y-2 border-t border-neutral-border pt-3">
      <p className="text-xs text-neutral-placeholder">
        {post.timeAgo}
        {viewsLabel ? ` · ${viewsLabel}` : null}
      </p>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-secondary">
        <Stat label="Replies" value={post.replies} />
        <Stat label="Reposts" value={post.reposts} />
        <Stat label="Likes" value={post.likes} />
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