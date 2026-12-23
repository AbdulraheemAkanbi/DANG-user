"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Info,
  Layers,
  Loader2,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  useApproveSpacePostMutation,
  useRejectSpacePostMutation,
  useSpacePendingPostsInfiniteQuery,
} from "@/app/spaces/api-requests";
import { PostCard } from "@/components/feed/post-card";
import { SpaceAboutAside } from "@/components/spaces/space-about-aside";
import { SpaceStatusConfirmModal } from "@/components/spaces/moderator/space-status-confirm-modal";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { handleApiError } from "@/lib/api-error";
import { spaceDetailPath } from "@/lib/spaces/normalize";
import type { SpaceDetail } from "@/lib/spaces-data";
import type { FeedPost } from "@/lib/dummy-data";
import { cn } from "@/lib/utils";

type SpaceModerationQueueViewProps = {
  space: SpaceDetail;
};

export function SpaceModerationQueueView({ space }: SpaceModerationQueueViewProps) {
  const spaceId = space.spaceId ?? space.id;
  const pendingQuery = useSpacePendingPostsInfiniteQuery(spaceId);
  const approveMutation = useApproveSpacePostMutation(spaceId);
  const rejectMutation = useRejectSpacePostMutation(spaceId);

  const [search, setSearch] = React.useState("");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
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

  const selected = React.useMemo(
    () => posts.find((p) => p.id === selectedId) ?? filtered[0] ?? null,
    [filtered, posts, selectedId],
  );

  React.useEffect(() => {
    if (!selectedId && filtered[0]) setSelectedId(filtered[0].id);
  }, [filtered, selectedId]);

  const runApprove = async () => {
    if (!selected) return;
    try {
      await approveMutation.mutateAsync(selected.id);
      toast.success("Post approved.");
      setConfirm(null);
      setSelectedId(null);
    } catch (err) {
      handleApiError(err, { fallback: "Could not approve post." });
    }
  };

  const runReject = async (reason?: string) => {
    if (!selected || !reason) return;
    try {
      await rejectMutation.mutateAsync({ postId: selected.id, reason });
      toast.success("Post rejected.");
      setConfirm(null);
      setSelectedId(null);
    } catch (err) {
      handleApiError(err, { fallback: "Could not reject post." });
    }
  };

  return (
    <div className="flex min-h-full w-full gap-9">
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
            Moderation Queue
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
                <button
                  type="button"
                  className={cn(
                    "w-full rounded-2xl text-left transition-shadow",
                    selected?.id === post.id
                      ? "ring-2 ring-primary-400"
                      : "ring-1 ring-transparent",
                  )}
                  onClick={() => setSelectedId(post.id)}
                >
                  <PostCard
                    post={post}
                    spaceId={spaceId}
                    spaceModerator
                    surface
                  />
                </button>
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

      <ModerationDetailAside
        space={space}
        spaceId={spaceId}
        selected={selected}
        onApprove={() => setConfirm("approve")}
        onReject={() => setConfirm("reject")}
        approving={approveMutation.isPending}
        rejecting={rejectMutation.isPending}
      />

      <SpaceStatusConfirmModal
        open={confirm === "approve"}
        onOpenChange={(v) => !v && setConfirm(null)}
        variant="approve"
        pending={approveMutation.isPending}
        onConfirm={() => void runApprove()}
      />
      <SpaceStatusConfirmModal
        open={confirm === "reject"}
        onOpenChange={(v) => !v && setConfirm(null)}
        variant="reject"
        pending={rejectMutation.isPending}
        onConfirm={({ reason }) => void runReject(reason)}
      />
    </div>
  );
}

function ModerationDetailAside({
  space,
  spaceId,
  selected,
  onApprove,
  onReject,
  approving,
  rejecting,
}: {
  space: SpaceDetail;
  spaceId: string;
  selected: FeedPost | null;
  onApprove: () => void;
  onReject: () => void;
  approving: boolean;
  rejecting: boolean;
}) {
  if (!selected) {
    return (
      <aside className="hidden w-[372px] shrink-0 xl:block">
        <SpaceAboutAside space={space} spaceId={spaceId} membersEnabled />
      </aside>
    );
  }

  return (
    <aside className="hidden h-full w-[380px] shrink-0 flex-col overflow-hidden rounded-[20px] border border-neutral-border bg-neutral-white xl:flex">
      <div className="flex items-center justify-between border-b border-neutral-border px-4 py-3">
        <h2 className="text-sm font-bold">Post details</h2>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <PostCard
          post={selected}
          spaceId={spaceId}
          spaceModerator
          layout="detail"
          surface
        />
      </div>
      <div className="shrink-0 space-y-3 border-t border-neutral-border p-4">
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-11 flex-1 rounded-full border-secondary-200 text-secondary-600"
            disabled={rejecting || approving}
            onClick={onReject}
          >
            <X className="mr-1 size-4" />
            Reject
          </Button>
          <Button
            type="button"
            variant="brand"
            className="h-11 flex-1 rounded-full"
            disabled={approving || rejecting}
            onClick={onApprove}
          >
            <Check className="mr-1 size-4" />
            Approve
          </Button>
        </div>
        <p className="flex items-start gap-2 rounded-xl bg-primary-50 px-3 py-2 text-xs text-primary-900">
          <Info className="mt-0.5 size-4 shrink-0" />
          Approving this post will make it visible to all members in this space.
        </p>
      </div>
    </aside>
  );
}