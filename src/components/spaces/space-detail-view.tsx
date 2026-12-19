"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  ImageIcon,
  Newspaper,
  Plus,
  TrendingUp,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";

import {
  useAcceptSpaceGuidelinesMutation,
  useApplySpaceMutation,
  useJoinSpaceMutation,
  useLeaveSpaceMutation,
  useSpacePostsInfiniteQuery,
} from "@/app/spaces/api-requests";
import { FeedInfiniteScrollFooter } from "@/components/feed/feed-infinite-scroll-footer";
import { PostCard } from "@/components/feed/post-card";
import { useFeedInfiniteScroll } from "@/hooks/use-feed-infinite-scroll";
import { SpaceAboutAside } from "@/components/spaces/space-about-aside";
import { SpaceCreatePostModal } from "@/components/spaces/space-create-post-modal";
import { SpaceHero } from "@/components/spaces/space-hero";
import { SpaceJoinGate } from "@/components/spaces/space-join-gate";
import { SpaceLeaveModal } from "@/components/spaces/space-leave-modal";
import { SpaceRulesModal } from "@/components/spaces/space-rules-modal";
import { SpaceLiveCard } from "@/components/spaces/space-live-card";
import { SpaceLiveRoomModal } from "@/components/spaces/space-live-room-modal";
import { SpaceUpcomingMeetings } from "@/components/spaces/space-upcoming-meetings";
import { PostCardSkeleton } from "@/components/ui/content-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { getApiErrorMessage, handleApiError } from "@/lib/api-error";
import { spaceDetailPath } from "@/lib/spaces/normalize";
import type { SpaceDetail } from "@/lib/spaces-data";
import { cn } from "@/lib/utils";

const FEED_TABS = ["Trending", "New", "Media"] as const;

type FeedTab = (typeof FEED_TABS)[number];

const FEED_TAB_EMPTY: Record<
  FeedTab,
  { icon: LucideIcon; title: string; description: string }
> = {
  Trending: {
    icon: TrendingUp,
    title: "Nothing trending yet",
    description:
      "When posts gain traction in this space, they will show up here.",
  },
  New: {
    icon: Clock,
    title: "No recent posts",
    description:
      "Posts from the last few hours will appear here when members share.",
  },
  Media: {
    icon: ImageIcon,
    title: "No media posts yet",
    description:
      "Photos and videos shared in this space will show up in this tab.",
  },
};

type SpaceDetailViewProps = {
  space: SpaceDetail;
};

export const SpaceDetailView = React.memo(function SpaceDetailView({
  space,
}: SpaceDetailViewProps) {
  const spaceId = space.spaceId ?? space.id;
  const joined = Boolean(space.isMember);
  const pending = Boolean(space.applicationPending);

  const [rulesOpen, setRulesOpen] = React.useState(false);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [tab, setTab] = React.useState<(typeof FEED_TABS)[number]>("Trending");
  const [joining, setJoining] = React.useState(false);
  const [leaveOpen, setLeaveOpen] = React.useState(false);
  const [liveOpen, setLiveOpen] = React.useState(false);

  const router = useRouter();
  const joinMutation = useJoinSpaceMutation(spaceId);
  const leaveMutation = useLeaveSpaceMutation(spaceId);
  const applyMutation = useApplySpaceMutation(spaceId);
  const acceptGuidelinesMutation = useAcceptSpaceGuidelinesMutation(spaceId);

  const postsQuery = useSpacePostsInfiniteQuery(
    joined ? spaceId : null,
    tab,
  );

  const posts = React.useMemo(
    () => postsQuery.data?.pages.flatMap((p) => p.posts) ?? [],
    [postsQuery.data?.pages],
  );

  const liveBannerPost = React.useMemo(
    () =>
      tab === "Trending" ? posts.find((p) => p.live?.isLive) : undefined,
    [posts, tab],
  );

  const feedPosts = React.useMemo(
    () =>
      liveBannerPost
        ? posts.filter((p) => p.id !== liveBannerPost.id)
        : posts,
    [posts, liveBannerPost],
  );

  useFeedInfiniteScroll({
    enabled: joined && !postsQuery.isLoading && !postsQuery.isError,
    hasNextPage: postsQuery.hasNextPage,
    isFetchingNextPage: postsQuery.isFetchingNextPage,
    fetchNextPage: () => void postsQuery.fetchNextPage(),
  });

  const openJoinFlow = React.useCallback(() => setRulesOpen(true), []);

  const onAgreeJoin = React.useCallback(async () => {
    setJoining(true);
    try {
      const isPrivateCircle =
        space.spaceType === "circle" && Boolean(space.isPrivate);

      if (space.spaceType === "circle") {
        await acceptGuidelinesMutation.mutateAsync();
      }

      if (isPrivateCircle) {
        await applyMutation.mutateAsync();
        toast.success("Application sent — we'll notify you when it's reviewed.");
      } else {
        await joinMutation.mutateAsync();
        toast.success(`Welcome to ${space.name}!`);
      }
      setRulesOpen(false);
    } catch (error) {
      handleApiError(error, {
        fallback: "Could not join this space. Try again.",
      });
    } finally {
      setJoining(false);
    }
  }, [
    acceptGuidelinesMutation,
    applyMutation,
    joinMutation,
    space.isPrivate,
    space.name,
    space.spaceType,
  ]);

  const openCreate = React.useCallback(() => {
    if (joined) setCreateOpen(true);
    else openJoinFlow();
  }, [joined, openJoinFlow]);

  const openLeave = React.useCallback(() => setLeaveOpen(true), []);

  const confirmLeave = React.useCallback(async () => {
    try {
      await leaveMutation.mutateAsync();
      toast.success(`You left ${space.name}`);
      setLeaveOpen(false);
      router.push("/spaces");
    } catch (error) {
      handleApiError(error, { fallback: "Could not leave this space." });
    }
  }, [leaveMutation, router, space.name]);

  const showPromoCards = tab === "Trending";
  const tabEmpty = FEED_TAB_EMPTY[tab];
  const showJoinGate = !joined && !pending;

  return (
    <div className="flex min-h-full w-full gap-9">
      <div className="relative min-w-0 flex-1 bg-neutral-background">
        <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-neutral-border bg-neutral-white/95 py-3 backdrop-blur">
          <Link
            href="/spaces"
            className="inline-flex size-9 items-center justify-center rounded-full bg-white text-neutral-dark"
            aria-label="Back"
          >
            <ArrowLeft className="size-5" />
          </Link>
        </div>

        <SpaceHero
          space={space}
          joined={joined}
          onJoinClick={openJoinFlow}
          onExitClick={joined ? openLeave : undefined}
        />

        {pending && !joined ? (
          <p className="mx-4 mt-4 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900">
            Your request to join is pending review.
          </p>
        ) : null}

        <div
          role="tablist"
          className="flex w-full border-b border-neutral-border bg-neutral-background"
        >
          {FEED_TABS.map((item) => {
            const active = tab === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item)}
                className={cn(
                  "relative flex-1 py-3 text-center text-sm font-medium transition-colors",
                  active
                    ? "text-neutral-black"
                    : "text-neutral-placeholder hover:text-neutral-dark",
                )}
              >
                {item}
                {active ? (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-primary-500" />
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="relative min-h-[320px]">
          <div
            className={cn(
              "flex flex-col gap-4 py-4 sm:py-5",
              showJoinGate && "pointer-events-none select-none blur-sm",
            )}
          >
            {showPromoCards ? (
              <>
                <SpaceUpcomingMeetings spaceId={spaceId} enabled={joined} />
                {liveBannerPost?.live ? (
                  <SpaceLiveCard
                    live={liveBannerPost.live}
                    spaceId={spaceId}
                    onJoinSuccess={() => setLiveOpen(true)}
                  />
                ) : null}
              </>
            ) : null}
            {postsQuery.isLoading && joined ? (
              <div className="flex flex-col gap-3">
                <PostCardSkeleton />
                <PostCardSkeleton />
                <PostCardSkeleton />
              </div>
            ) : null}
            {feedPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                spaceId={spaceId}
                cardNavigable
                postHref={`${spaceDetailPath(space)}/posts/${post.id}`}
              />
            ))}
            {joined && postsQuery.isError ? (
              <EmptyState
                compact
                icon={Newspaper}
                title="Could not load posts"
                description={getApiErrorMessage(
                  postsQuery.error,
                  "Try again in a moment.",
                )}
                iconClassName="text-error"
                iconWrapClassName="bg-secondary-50"
              />
            ) : null}
            {joined &&
            !postsQuery.isLoading &&
            !postsQuery.isError &&
            posts.length === 0 ? (
              <EmptyState
                compact
                icon={tabEmpty.icon}
                title={tabEmpty.title}
                description={tabEmpty.description}
              />
            ) : null}
            <FeedInfiniteScrollFooter
              hasNextPage={postsQuery.hasNextPage}
              isFetchingNextPage={postsQuery.isFetchingNextPage}
            />
          </div>
          {showJoinGate ? <SpaceJoinGate onJoin={openJoinFlow} /> : null}
        </div>

        {joined ? (
          <button
            type="button"
            onClick={openCreate}
            className="fixed bottom-24 right-6 z-20 flex size-14 items-center justify-center rounded-full bg-primary-500 text-white shadow-lg transition-transform hover:scale-105 lg:bottom-8 lg:right-[calc(372px+2rem)]"
            aria-label="Create post in space"
          >
            <Plus className="size-6" strokeWidth={2.5} />
          </button>
        ) : null}
      </div>

      <SpaceAboutAside
        space={space}
        spaceId={spaceId}
        locked={showJoinGate}
        membersEnabled={joined}
      />

      <SpaceRulesModal
        open={rulesOpen}
        onOpenChange={setRulesOpen}
        space={space}
        onAgree={onAgreeJoin}
        agreeing={joining}
      />
      <SpaceCreatePostModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        space={space}
      />
      <SpaceLeaveModal
        open={leaveOpen}
        onOpenChange={setLeaveOpen}
        spaceName={space.name}
        onConfirm={confirmLeave}
        pending={leaveMutation.isPending}
      />
      <SpaceLiveRoomModal open={liveOpen} onOpenChange={setLiveOpen} />
    </div>
  );
});