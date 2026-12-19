"use client";

import * as React from "react";
import Link from "next/link";
import { Newspaper, UserPlus } from "lucide-react";

import type { HomeFeedTab } from "@/app/(app)/home/api-requests/posts/feed";
import { useHomeFeedInfiniteQuery } from "@/app/(app)/home/api-requests/posts/feed";
import { FeedInfiniteScrollFooter } from "@/components/feed/feed-infinite-scroll-footer";
import { PostCard } from "@/components/feed/post-card";
import { Button } from "@/components/ui/button";
import { useFeedInfiniteScroll } from "@/hooks/use-feed-infinite-scroll";
import { CommunityFeedSkeleton } from "@/components/ui/content-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { getApiErrorMessage } from "@/lib/api-error";

type HomeFeedListProps = {
  tab: HomeFeedTab;
};

export function HomeFeedList({ tab }: HomeFeedListProps) {
  const feedQuery = useHomeFeedInfiniteQuery(tab);

  const posts = React.useMemo(
    () => feedQuery.data?.pages.flatMap((p) => p.posts) ?? [],
    [feedQuery.data?.pages],
  );

  useFeedInfiniteScroll({
    enabled: !feedQuery.isPending && !feedQuery.isError,
    hasNextPage: feedQuery.hasNextPage,
    isFetchingNextPage: feedQuery.isFetchingNextPage,
    fetchNextPage: () => void feedQuery.fetchNextPage(),
  });

  if (feedQuery.isPending) {
    return <CommunityFeedSkeleton />;
  }

  if (feedQuery.isError) {
    return (
      <EmptyState
        icon={Newspaper}
        title="Couldn’t load your feed"
        description={getApiErrorMessage(
          feedQuery.error,
          "Pull to refresh or try again.",
        )}
        actions={
          <Button
            variant="brand"
            className="rounded-full"
            onClick={() => feedQuery.refetch()}
          >
            Retry
          </Button>
        }
      />
    );
  }

  if (posts.length === 0) {
    return (
      <EmptyState
        icon={tab === "following" ? UserPlus : Newspaper}
        title={
          tab === "following"
            ? "No posts from people you follow"
            : "Nothing in your feed yet"
        }
        description={
          tab === "following"
            ? "Follow sisters to see their posts in this tab."
            : "When sisters post to All Sisters and your spaces, posts show up here."
        }
        actions={
          tab === "following" ? (
            <Button variant="brand" className="rounded-full" asChild>
              <Link href="/sisters-near-you">Find sisters to follow</Link>
            </Button>
          ) : (
            <Button variant="brand" className="rounded-full" asChild>
              <Link href="/community">Browse community</Link>
            </Button>
          )
        }
      />
    );
  }

  return (
    <>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} cardNavigable />
      ))}
      <FeedInfiniteScrollFooter
        hasNextPage={feedQuery.hasNextPage}
        isFetchingNextPage={feedQuery.isFetchingNextPage}
      />
    </>
  );
}