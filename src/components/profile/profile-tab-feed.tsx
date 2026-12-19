"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FileImage,
  FileQuestion,
  MessageSquare,
  Repeat2,
  ScrollText,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import {
  useDeleteRepostMutation,
  useMyPostsInfiniteQuery,
  useUserPostsInfiniteQuery,
  useUserRepostsQuery,
} from "@/app/(app)/profile/api-requests/posts";
import { PostCard } from "@/components/feed/post-card";
import { PostReactionControl } from "@/components/feed/post-reaction-control";
import { ProfileAboutTab } from "@/components/profile/profile-about-tab";
import { Button } from "@/components/ui/button";
import { CommunityFeedSkeleton } from "@/components/ui/content-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getApiErrorMessage, handleApiError } from "@/lib/api-error";
import type { ProfileRecord } from "@/lib/profile-data";
import type { FeedPost, ProfileRepostItem } from "@/lib/dummy-data";
import { getAvatarImageSrc } from "@/lib/marketing-images";
import { useAuthSession } from "@/app/signin/request";
import {
  authorProfilePath,
  profileViewerFromSession,
} from "@/lib/profile-routes";
import { cn } from "@/lib/utils";

import type { ProfileTabId } from "@/lib/profile/profile-tabs";

export type { ProfileTabId } from "@/lib/profile/profile-tabs";

type ProfileTabFeedProps = {
  profile: ProfileRecord;
  tab: ProfileTabId;
  isSelf?: boolean;
};

export function ProfileFeedSection({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 py-4 sm:py-5">{children}</div>
  );
}

export const ProfileTabFeed = React.memo(function ProfileTabFeed({
  profile,
  tab,
  isSelf,
}: ProfileTabFeedProps) {
  if (tab === "about") {
    return (
      <ProfileFeedSection>
        <ProfileAboutTab profile={profile} isSelf={isSelf} />
      </ProfileFeedSection>
    );
  }

  if (tab === "posts") {
    return (
      <ProfilePostsTab profileId={profile.id} isSelf={Boolean(isSelf)} />
    );
  }

  if (tab === "replies") {
    return <ProfileRepliesTab profileId={profile.id} />;
  }

  if (tab === "media") {
    return <ProfileMediaTab profileId={profile.id} />;
  }

  if (tab === "reposts") {
    return (
      <ProfileRepostsTab profile={profile} isSelf={Boolean(isSelf)} />
    );
  }

  return null;
});

function formatEngagementCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

function ProfileRepliesTab({ profileId }: { profileId: string }) {
  const repliesQuery = useUserPostsInfiniteQuery(profileId, "replies");

  const posts = React.useMemo(
    () => repliesQuery.data?.pages.flatMap((p) => p.posts) ?? [],
    [repliesQuery.data?.pages],
  );

  if (repliesQuery.isPending) {
    return (
      <ProfileFeedSection>
        <CommunityFeedSkeleton />
      </ProfileFeedSection>
    );
  }

  if (repliesQuery.isError) {
    return (
      <ProfileFeedSection>
        <EmptyState
          icon={FileQuestion}
          title="Couldn’t load replies"
          description={getApiErrorMessage(repliesQuery.error, "Try again later.")}
        />
      </ProfileFeedSection>
    );
  }

  if (posts.length === 0) {
    return (
      <ProfileFeedSection>
        <EmptyState
          icon={MessageSquare}
          title="No replies yet"
          description="When this sister replies to posts, they’ll show up here."
        />
      </ProfileFeedSection>
    );
  }

  return (
    <ProfileFeedSection>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} cardNavigable actionBar="feed" />
      ))}
      {repliesQuery.hasNextPage ? (
        <div className="flex justify-center py-2">
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            disabled={repliesQuery.isFetchingNextPage}
            onClick={() => repliesQuery.fetchNextPage()}
          >
            {repliesQuery.isFetchingNextPage ? "Loading…" : "Load more"}
          </Button>
        </div>
      ) : null}
    </ProfileFeedSection>
  );
}

function ProfilePostsTab({
  profileId,
  isSelf,
}: {
  profileId: string;
  isSelf: boolean;
}) {
  const mineQuery = useMyPostsInfiniteQuery({ enabled: isSelf });
  const userQuery = useUserPostsInfiniteQuery(profileId, "posts", {
    enabled: !isSelf,
  });
  const query = isSelf ? mineQuery : userQuery;

  const posts = React.useMemo(() => {
    if (isSelf) {
      return mineQuery.data?.pages.flatMap((p) => p.posts) ?? [];
    }
    return userQuery.data?.pages.flatMap((p) => p.posts) ?? [];
  }, [isSelf, mineQuery.data?.pages, userQuery.data?.pages]);

  if (query.isPending) {
    return (
      <ProfileFeedSection>
        <CommunityFeedSkeleton />
      </ProfileFeedSection>
    );
  }

  if (query.isError) {
    return (
      <ProfileFeedSection>
        <EmptyState
          icon={FileQuestion}
          title="Couldn’t load posts"
          description={getApiErrorMessage(query.error, "Try again later.")}
        />
      </ProfileFeedSection>
    );
  }

  if (posts.length === 0) {
    return (
      <ProfileFeedSection>
        <EmptyState
          icon={ScrollText}
          title="No posts yet"
          description={
            isSelf
              ? "Share your first post from Home — text, photos, or video."
              : "This sister hasn’t shared any posts yet."
          }
          actions={
            isSelf ? (
              <Button variant="brand" className="rounded-full" asChild>
                <Link href="/home">Go to Home</Link>
              </Button>
            ) : undefined
          }
        />
      </ProfileFeedSection>
    );
  }

  const hasNext = isSelf ? mineQuery.hasNextPage : userQuery.hasNextPage;
  const fetchNext = isSelf
    ? mineQuery.fetchNextPage
    : userQuery.fetchNextPage;
  const fetching = isSelf
    ? mineQuery.isFetchingNextPage
    : userQuery.isFetchingNextPage;

  return (
    <ProfileFeedSection>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          cardNavigable
          actionBar={isSelf ? "profile-own" : "feed"}
        />
      ))}
      {hasNext ? (
        <div className="flex justify-center py-2">
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            disabled={fetching}
            onClick={() => fetchNext()}
          >
            {fetching ? "Loading…" : "Load more"}
          </Button>
        </div>
      ) : null}
    </ProfileFeedSection>
  );
}

function ProfileMediaTab({ profileId }: { profileId: string }) {
  const mediaQuery = useUserPostsInfiniteQuery(profileId, "media");

  const posts = React.useMemo(
    () => mediaQuery.data?.pages.flatMap((p) => p.posts) ?? [],
    [mediaQuery.data?.pages],
  );

  if (mediaQuery.isPending) {
    return (
      <ProfileFeedSection>
        <div className="grid grid-cols-3 gap-2 px-1">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="aspect-square animate-pulse rounded-2xl bg-neutral-surface"
            />
          ))}
        </div>
      </ProfileFeedSection>
    );
  }

  if (mediaQuery.isError) {
    return (
      <ProfileFeedSection>
        <EmptyState
          icon={FileImage}
          title="Couldn’t load media"
          description={getApiErrorMessage(mediaQuery.error, "Try again later.")}
        />
      </ProfileFeedSection>
    );
  }

  if (posts.length === 0) {
    return (
      <ProfileFeedSection>
        <EmptyState
          icon={FileImage}
          title="No media yet"
          description="Posts with photos or video from this profile will appear in this grid."
        />
      </ProfileFeedSection>
    );
  }

  return (
    <ProfileFeedSection>
      <div className="grid grid-cols-3 gap-2 px-1">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/posts/${post.id}`}
            className="relative aspect-square overflow-hidden rounded-2xl bg-neutral-surface"
          >
            {post.mediaUrl ? (
              <Image
                src={post.mediaUrl}
                alt=""
                fill
                className="object-cover"
                sizes="120px"
                unoptimized
              />
            ) : (
              <span className="flex size-full items-center justify-center p-2 text-center text-[10px] text-neutral-secondary">
                {post.body.slice(0, 40)}
              </span>
            )}
          </Link>
        ))}
      </div>
      {mediaQuery.hasNextPage ? (
        <div className="flex justify-center py-2">
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            disabled={mediaQuery.isFetchingNextPage}
            onClick={() => mediaQuery.fetchNextPage()}
          >
            {mediaQuery.isFetchingNextPage ? "Loading…" : "Load more"}
          </Button>
        </div>
      ) : null}
    </ProfileFeedSection>
  );
}

function ProfileRepostsTab({
  profile,
  isSelf,
}: {
  profile: ProfileRecord;
  isSelf: boolean;
}) {
  const profileId = profile.id;
  const [page, setPage] = React.useState(1);
  const repostsQuery = useUserRepostsQuery(profileId, page);
  const deleteRepost = useDeleteRepostMutation(profileId);
  const [items, setItems] = React.useState<ProfileRepostItem[]>([]);

  React.useEffect(() => {
    const batch = repostsQuery.data?.items ?? [];
    if (page === 1) setItems(batch);
    else if (batch.length > 0) {
      setItems((prev) => {
        const ids = new Set(prev.map((i) => i.repostId));
        return [...prev, ...batch.filter((b) => !ids.has(b.repostId))];
      });
    }
  }, [repostsQuery.data, page]);

  const totalPages = repostsQuery.data?.totalPages ?? 1;

  if (repostsQuery.isPending) {
    return (
      <ProfileFeedSection>
        <CommunityFeedSkeleton />
      </ProfileFeedSection>
    );
  }

  if (repostsQuery.isError) {
    return (
      <ProfileFeedSection>
        <EmptyState
          icon={FileQuestion}
          title="Couldn’t load reposts"
          description={getApiErrorMessage(repostsQuery.error, "Try again.")}
        />
      </ProfileFeedSection>
    );
  }

  if (items.length === 0) {
    return (
      <ProfileFeedSection>
        <EmptyState
          icon={Repeat2}
          title="No reposts yet"
          description={
            isSelf
              ? "When you repost a sister’s post, it will show up here."
              : "This sister hasn’t reposted anything yet."
          }
          actions={
            isSelf ? (
              <Button variant="brand" className="rounded-full" asChild>
                <Link href="/home">Explore your feed</Link>
              </Button>
            ) : undefined
          }
        />
      </ProfileFeedSection>
    );
  }

  return (
    <ProfileFeedSection>
      {items.map((item) => (
        <RepostCard
          key={item.repostId}
          item={item}
          reposterLabel={isSelf ? "You" : profile.name}
          isSelf={isSelf}
          onRemove={() =>
            deleteRepost.mutate(item.repostId, {
              onSuccess: () => toast.success("Repost removed"),
              onError: (error) =>
                handleApiError(error, { fallback: "Could not remove repost." }),
            })
          }
          removing={deleteRepost.isPending}
        />
      ))}
      {page < totalPages ? (
        <div className="flex justify-center py-2">
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            disabled={repostsQuery.isFetching}
            onClick={() => setPage((p) => p + 1)}
          >
            Load more
          </Button>
        </div>
      ) : null}
    </ProfileFeedSection>
  );
}

function RepostCard({
  item,
  reposterLabel,
  isSelf,
  onRemove,
  removing,
}: {
  item: ProfileRepostItem;
  reposterLabel: string;
  isSelf: boolean;
  onRemove: () => void;
  removing: boolean;
}) {
  const { post } = item;
  const postHref = `/posts/${post.id}`;

  return (
    <article className="dang-surface bg-neutral-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <Repeat2 className="size-3.5 shrink-0" strokeWidth={2} />
          <span>
            {reposterLabel} reposted · {item.repostedAgo}
          </span>
        </p>
        {isSelf ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 gap-1 text-secondary-500"
            disabled={removing}
            onClick={onRemove}
          >
            <Trash2 className="size-4" />
            Remove
          </Button>
        ) : null}
      </div>

      <RepostEmbeddedPost post={post} href={postHref} isSelf={isSelf} />
    </article>
  );
}

function RepostEmbeddedPost({
  post,
  href,
  isSelf,
}: {
  post: FeedPost;
  href: string;
  isSelf: boolean;
}) {
  const { data: session } = useAuthSession();
  const viewer = profileViewerFromSession(session);
  const profileHref = post.anonymous
    ? href
    : authorProfilePath(post.author, viewer);
  const handle = post.author.handle.startsWith("@")
    ? post.author.handle
    : `@${post.author.handle.replace(/^@/, "")}`;

  return (
    <div className="mt-3 rounded-2xl bg-[#F3F2F7] p-4 sm:p-5">
      <div className="flex gap-3">
        <Link href={profileHref} className="shrink-0">
          <Avatar
            initials={post.author.initials}
            color={post.author.color}
            src={post.author.avatarSrc ?? getAvatarImageSrc(post.author.id)}
            size="md"
          />
        </Link>
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <Link
              href={profileHref}
              className="text-sm font-bold text-neutral-black hover:underline"
            >
              {post.author.name}
            </Link>
            {post.verified ? (
              <span
                className="inline-flex size-4 items-center justify-center rounded-full bg-primary-500 text-[9px] font-bold text-white"
                aria-label="Verified"
              >
                ✓
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 text-xs text-neutral-placeholder">
            {handle} · {post.timeAgo}
          </p>
        </div>
      </div>

      <Link href={href} className="mt-3 block">
        {post.body ? (
          <p className="text-sm leading-relaxed text-neutral-dark">{post.body}</p>
        ) : null}
        {post.tags.length ? (
          <div className={cn("flex flex-wrap gap-1.5", post.body ? "mt-2" : "")}>
            {post.tags.map((tag) => (
              <Badge key={tag} variant="brand">
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}
        {post.mediaUrl ? (
          <div
            className={cn(
              "relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-2xl bg-neutral-surface",
              !post.body && !post.tags.length && "mt-0",
            )}
          >
            <Image
              src={post.mediaUrl}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 480px"
              unoptimized
            />
          </div>
        ) : null}
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <PostReactionControl
          post={post}
          countLabel={formatEngagementCount(post.likes)}
        />
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-neutral-placeholder transition-colors hover:bg-neutral-white/60 hover:text-neutral-dark"
        >
          <MessageSquare className="size-4" strokeWidth={1.75} />
          <span className="text-xs">{formatEngagementCount(post.replies)}</span>
        </Link>
        {!isSelf ? (
          <Link
            href={href}
            className="ml-auto inline-flex h-9 items-center rounded-full border border-neutral-border bg-neutral-white px-4 text-sm font-semibold text-neutral-black transition-colors hover:bg-neutral-surface"
          >
            Repost
          </Link>
        ) : null}
      </div>
    </div>
  );
}