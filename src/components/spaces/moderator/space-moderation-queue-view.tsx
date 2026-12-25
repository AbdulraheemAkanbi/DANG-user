"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Layers, Loader2, Search } from "lucide-react";
import { toast } from "sonner";

import {
  useApproveSpacePostMutation,
  useRejectSpacePostMutation,
  useSpacePendingPostsInfiniteQuery,
} from "@/app/spaces/api-requests";
import { PostCard } from "@/components/feed/post-card";
import { InPageRightRail } from "@/components/app/in-page-right-rail";
import { SpaceAboutAside } from "@/components/spaces/space-about-aside";
import { SpaceStatusConfirmModal } from "@/components/spaces/moderator/space-status-confirm-modal";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { handleApiError } from "@/lib/api-error";
import { spaceDetailPath } from "@/lib/spaces/normalize";
import type { SpaceDetail } from "@/lib/spaces-data";

type SpaceModerationQueueViewProps = {
  space: SpaceDetail;
};

export function SpaceModerationQueueView({ space }: SpaceModerationQueueViewProps) {
  const spaceId = space.spaceId ?? space.id;
  const pendingQuery = useSpacePendingPostsInfiniteQuery(spaceId);
  const approveMutation = useApproveSpacePostMutation(spaceId);
  const rejectMutation = useRejectSpacePostMutation(spaceId);

  const [search, setSearch] = React.useState("");
  const [actionPostId, setActionPostId] = React.useState<string | null>(null);
  const [confirm, setConfirm] = React.useState<"approve" | "reject" | null>(
    null,
  );

  const posts = React.useMemo(
    () => pendingQuery.data?.pages.flatMap((p) => p.posts) ?? [],
    [pendingQuery.data?.pages],
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (p) =>
        p.author.name.toLowerCase().includes(q)
        || p.body.toLowerCase().includes(q),
    );
  }, [posts, search]);

  const actionPost = React.useMemo(
    () => posts.find((p) => p.id === actionPostId) ?? null,
    [actionPostId, posts],
  );

  const mutationBusy = approveMutation.isPending || rejectMutation.isPending;

  const openApprove = (postId: string) => {
    setActionPostId(postId);
    setConfirm("approve");
  };

  const openReject = (postId: string) => {
    setActionPostId(postId);
    setConfirm("reject");
  };

  const runApprove = async () => {
    if (!actionPostId) return;
    try {
      await approveMutation.mutateAsync(actionPostId);
      toast.success("Post approved.");
      setConfirm(null);
      setActionPostId(null);
    } catch (err) {
      handleApiError(err, { fallback: "Could not approve post." });
    }
  };

  const runReject = async (reason?: string) => {
    if (!actionPostId || !reason) return;
    try {
      await rejectMutation.mutateAsync({ postId: actionPostId, reason });
      toast.success("Post rejected.");
      setConfirm(null);
      setActionPostId(null);
    } catch (err) {
      handleApiError(err, { fallback: "Could not reject post." });
    }
  };

  return (
    <div className="flex min-h-full w-full items-start gap-4 xl:gap-9">
      <div className="relative min-w-0 flex-1 bg-neutral-background px-4 sm:px-0">
        <div className="py-4">
          <Link
            href={spaceDetailPath(space)}
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-secondary hover:text-neutral-black"
          >
            <ArrowLeft className="size-4" />
            Back to Community
          </Link>
          <h1 className="mt-3 text-2xl font-bold text-neutral-black">
            Pending Posts
          </h1>
          <div className="mt-4 flex items-center gap-2 rounded-full border border-neutral-border bg-neutral-white px-3 py-2">
            <Search className="size-4 text-neutral-placeholder" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by member name or post content..."
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </div>
        </div>

        {pendingQuery.isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="size-8 animate-spin text-primary-500" />
          </div>
        ) : null}

        {!pendingQuery.isLoading && filtered.length === 0 ? (
          <EmptyState
            compact
            icon={Layers}
            title="Queue is clear"
            description="No posts are waiting for approval in this space."
          />
        ) : null}

        {!pendingQuery.isLoading && filtered.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {filtered.map((post) => (
                <li key={post.id}>
                  <PostCard
                    post={post}
                    spaceId={spaceId}
                    spaceModerator
                    surface
                    actionBar="moderation-pending"
                    showActionDivider
                    onModerationReject={() => openReject(post.id)}
                    onModerationApprove={() => openApprove(post.id)}
                    moderationActionsDisabled={mutationBusy}
                  />
                </li>
            ))}
          </ul>
        ) : null}

        {pendingQuery.hasNextPage && !pendingQuery.isLoading ? (
          <div className="flex justify-center pb-8 pt-4">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              disabled={pendingQuery.isFetchingNextPage}
              onClick={() => void pendingQuery.fetchNextPage()}
            >
              {pendingQuery.isFetchingNextPage ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Loading…
                </>
              ) : (
                "Load more"
              )}
            </Button>
          </div>
        ) : (
          <div className="pb-8" />
        )}
      </div>

      <InPageRightRail>
        <SpaceAboutAside space={space} spaceId={spaceId} membersEnabled />
      </InPageRightRail>

      <SpaceStatusConfirmModal
        open={confirm === "approve" && Boolean(actionPost)}
        onOpenChange={(v) => {
          if (!v) {
            setConfirm(null);
            setActionPostId(null);
          }
        }}
        variant="approve"
        pending={approveMutation.isPending}
        onConfirm={() => void runApprove()}
      />
      <SpaceStatusConfirmModal
        open={confirm === "reject" && Boolean(actionPost)}
        onOpenChange={(v) => {
          if (!v) {
            setConfirm(null);
            setActionPostId(null);
          }
        }}
        variant="reject"
        pending={rejectMutation.isPending}
        onConfirm={({ reason }) => void runReject(reason)}
      />
    </div>
  );
}