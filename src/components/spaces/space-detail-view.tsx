"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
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
  useInviteSpaceMemberMutation,
  useSpacePostsInfiniteQuery,
} from "@/app/spaces/api-requests";
import { FeedInfiniteScrollFooter } from "@/components/feed/feed-infinite-scroll-footer";
import { PostCard } from "@/components/feed/post-card";
import { useFeedInfiniteScroll } from "@/hooks/use-feed-infinite-scroll";
import { InPageRightRail } from "@/components/app/in-page-right-rail";
import { SpaceAboutAside } from "@/components/spaces/space-about-aside";
import { SpaceCreatePostModal } from "@/components/spaces/space-create-post-modal";
import { SpaceHero } from "@/components/spaces/space-hero";
import { SpaceJoinGate } from "@/components/spaces/space-join-gate";
import { SpaceLeaveModal } from "@/components/spaces/space-leave-modal";
import { SpaceRulesModal } from "@/components/spaces/space-rules-modal";
import { SpaceLiveCard } from "@/components/spaces/space-live-card";
import { SpaceCreateLiveRoomModal } from "@/components/spaces/moderator/space-create-live-room-modal";
import { SpaceManageModeratorsModal } from "@/components/spaces/moderator/space-manage-moderators-modal";
import { SpaceMemberPickerModal } from "@/components/spaces/moderator/space-member-picker-modal";
import {
  SpaceModeratorActionSheet,
  type SpaceModeratorAction,
} from "@/components/spaces/moderator/space-moderator-action-sheet";
import { SpaceOverviewPanel } from "@/components/spaces/moderator/space-overview-panel";
import { SpaceUpcomingMeetings } from "@/components/spaces/space-upcoming-meetings";
import { PostCardSkeleton } from "@/components/ui/content-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { getApiErrorMessage, handleApiError } from "@/lib/api-error";
import { spaceDetailPath } from "@/lib/spaces/normalize";
import { isSpaceModerator, type SpaceDetail } from "@/lib/spaces-data";
import { cn } from "@/lib/utils";

const MEMBER_FEED_TABS = ["Trending", "New", "Media", "About"] as const;
const MOD_FEED_TABS = ["Overview", "Trending", "New", "Media", "About"] as const;

type FeedTab = (typeof MOD_FEED_TABS)[number];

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
  Overview: {
    icon: TrendingUp,
    title: "Overview",
    description: "",
  },
  About: {
    icon: TrendingUp,
    title: "About",
    description: "",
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
  const isModerator = isSpaceModerator(space);
  const feedTabs = isModerator ? MOD_FEED_TABS : MEMBER_FEED_TABS;
  const [tab, setTab] = React.useState<FeedTab>(
    isModerator ? "Overview" : "Trending",
  );
  const [modSheetOpen, setModSheetOpen] = React.useState(false);
  const [liveRoomOpen, setLiveRoomOpen] = React.useState(false);
  const [manageModsOpen, setManageModsOpen] = React.useState(false);
  const [inviteMembersOpen, setInviteMembersOpen] = React.useState(false);
  const inviteMembersMutation = useInviteSpaceMemberMutation(spaceId);
  const [joining, setJoining] = React.useState(false);
  const [leaveOpen, setLeaveOpen] = React.useState(false);
  const router = useRouter();
  const joinMutation = useJoinSpaceMutation(spaceId);
  const leaveMutation = useLeaveSpaceMutation(spaceId);
  const applyMutation = useApplySpaceMutation(spaceId);
  const acceptGuidelinesMutation = useAcceptSpaceGuidelinesMutation(spaceId);

  const isFeedTab = tab !== "Overview" && tab !== "About";

  const feedTabForApi =
    tab === "Overview" || tab === "About" ? "Trending" : tab;

  const postsQuery = useSpacePostsInfiniteQuery(
    joined && isFeedTab ? spaceId : null,
    feedTabForApi,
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
    enabled: joined && isFeedTab && !postsQuery.isLoading && !postsQuery.isError,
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

  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 1001px)");
    const leaveAboutTab = () => {
      if (mq.matches && tab === "About") {
        setTab(isModerator ? "Overview" : "Trending");
      }
    };
    leaveAboutTab();
    mq.addEventListener("change", leaveAboutTab);
    return () => mq.removeEventListener("change", leaveAboutTab);
  }, [tab, isModerator]);

  const showPromoCards = tab === "Trending" || tab === "Overview";
  const showFeedPosts = isFeedTab;

  const onModeratorAction = React.useCallback((action: SpaceModeratorAction) => {
    switch (action) {
      case "create-post":
        setCreateOpen(true);
        break;
      case "create-live":
        setLiveRoomOpen(true);
        break;
      case "invite-moderators":
        setManageModsOpen(true);
        break;
      case "invite-members":
        setInviteMembersOpen(true);
        break;
      default:
        break;
    }
  }, []);
  const tabEmpty = FEED_TAB_EMPTY[tab];
  const showJoinGate = !joined && !pending;

  return (
    <div className="flex min-h-full w-full items-start gap-4 xl:gap-9">
      <div className="relative min-w-0 flex-1 bg-neutral-background">
        <SpaceHero
          space={space}
          joined={joined}
          onJoinClick={openJoinFlow}
          onExitClick={joined ? openLeave : undefined}
        />

        {pending && !joined ? (
          <p className="mt-4 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 max-[520px]:mx-0 min-[521px]:mx-4">
            Your request to join is pending review.
          </p>
        ) : null}

        <div
          role="tablist"
          className="flex w-full border-b border-neutral-border bg-neutral-background"
        >
          {feedTabs.map((item) => {
            const active = tab === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item)}
                className={cn(
                  "relative min-w-0 flex-1 basis-0 py-3 text-center text-sm font-medium transition-colors",
                  item === "About" && "hidden max-[1000px]:block",
                  active
                    ? "text-neutral-black"
                    : "text-neutral-placeholder hover:text-neutral-dark",
                )}
              >
                <span className="block truncate px-0.5">{item}</span>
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
            {tab === "Overview" && isModerator ? (
              <SpaceOverviewPanel
                space={space}
                spaceId={spaceId}
                onCreatePost={() => setCreateOpen(true)}
                onInviteMembers={() => setInviteMembersOpen(true)}
                onManageMods={() => setManageModsOpen(true)}
                onViewAllActivity={() => setTab("Trending")}
              />
            ) : null}
            {tab === "About" ? (
              <div className="min-[1001px]:hidden">
                <SpaceAboutAside
                  space={space}
                  spaceId={spaceId}
                  locked={showJoinGate}
                  membersEnabled={joined}
                  variant="main"
                />
              </div>
            ) : null}
            {showPromoCards && showFeedPosts ? (
              <>
                <SpaceUpcomingMeetings spaceId={spaceId} enabled={joined} />
                {liveBannerPost?.live ? (
                  <SpaceLiveCard
                    live={liveBannerPost.live}
                    spaceId={spaceId}
                  />
                ) : null}
              </>
            ) : null}
            {postsQuery.isLoading && joined && showFeedPosts ? (
              <div className="flex flex-col gap-3">
                <PostCardSkeleton />
                <PostCardSkeleton />
                <PostCardSkeleton />
              </div>
            ) : null}
            {showFeedPosts
              ? feedPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    spaceId={spaceId}
                    spaceModerator={isModerator}
                    cardNavigable
                    postHref={`${spaceDetailPath(space)}/posts/${post.id}`}
                  />
                ))
              : null}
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
            showFeedPosts &&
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

        {joined && isModerator ? (
          <SpaceModeratorActionSheet
            open={modSheetOpen}
            onOpenChange={setModSheetOpen}
            onAction={onModeratorAction}
            trigger={
              <button
                type="button"
                className="fixed z-20 flex size-14 items-center justify-center rounded-full bg-primary-500 text-white shadow-lg transition-transform hover:scale-105 max-[520px]:bottom-[9rem] max-[520px]:right-5 bottom-24 right-6 min-[1001px]:bottom-8 min-[1001px]:right-[calc(372px+2rem)]"
                aria-label="Moderator actions"
              >
                <Plus className="size-6" strokeWidth={2.5} />
              </button>
            }
          />
        ) : null}
        {joined && !isModerator ? (
          <button
            type="button"
            onClick={openCreate}
            className="fixed z-20 flex size-14 items-center justify-center rounded-full bg-primary-500 text-white shadow-lg transition-transform hover:scale-105 max-[520px]:bottom-[9rem] max-[520px]:right-5 bottom-24 right-6 min-[1001px]:bottom-8 min-[1001px]:right-[calc(372px+2rem)]"
            aria-label="Create post in space"
          >
            <Plus className="size-6" strokeWidth={2.5} />
          </button>
        ) : null}
      </div>

      <InPageRightRail>
        <SpaceAboutAside
          space={space}
          spaceId={spaceId}
          locked={showJoinGate}
          membersEnabled={joined}
        />
      </InPageRightRail>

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
      {isModerator ? (
        <>
          <SpaceCreateLiveRoomModal
            open={liveRoomOpen}
            onOpenChange={setLiveRoomOpen}
            space={space}
          />
          <SpaceManageModeratorsModal
            open={manageModsOpen}
            onOpenChange={setManageModsOpen}
            space={space}
          />
          <SpaceMemberPickerModal
            open={inviteMembersOpen}
            onOpenChange={setInviteMembersOpen}
            title="Invite Members"
            mode="multi"
            confirmLabel="Send Invite"
            dataSource={{ kind: "user-search" }}
            pending={inviteMembersMutation.isPending}
            onConfirm={(userIds) => {
              void inviteMembersMutation.mutateAsync(userIds).then(() => {
                toast.success("Invites sent.");
                setInviteMembersOpen(false);
              }).catch((error) => {
                handleApiError(error, { fallback: "Could not send invites." });
              });
            }}
          />
        </>
      ) : null}
    </div>
  );
});