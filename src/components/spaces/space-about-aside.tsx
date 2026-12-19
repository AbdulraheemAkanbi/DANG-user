"use client";

import * as React from "react";

import { useSpaceMembersInfiniteQuery } from "@/app/spaces/api-requests";
import { SpaceMemberRow } from "@/components/spaces/space-member-row";
import { Button } from "@/components/ui/button";
import type { SpaceDetail, SpaceMember } from "@/lib/spaces-data";
import { cn } from "@/lib/utils";

type SpaceAboutAsideProps = {
  space: SpaceDetail;
  spaceId: string;
  /** Blur moderators / members (pre-join gate). */
  locked?: boolean;
  /** Fetch member list (off for non-members on space detail). */
  membersEnabled?: boolean;
};

export const SpaceAboutAside = React.memo(function SpaceAboutAside({
  space,
  spaceId,
  locked = false,
  membersEnabled = true,
}: SpaceAboutAsideProps) {
  const membersQuery = useSpaceMembersInfiniteQuery(
    membersEnabled ? spaceId : null,
  );

  const members = React.useMemo(
    () => membersQuery.data?.pages.flatMap((p) => p.members) ?? [],
    [membersQuery.data?.pages],
  );

  const moderators = React.useMemo(() => {
    if (space.moderators && space.moderators.length > 0) {
      return space.moderators;
    }
    return members.filter((m) => m.role === "moderator");
  }, [members, space.moderators]);

  const regularMembers = React.useMemo(
    () => members.filter((m) => m.role !== "moderator"),
    [members],
  );

  return (
    <aside className="hidden h-full w-[372px] shrink-0 flex-col gap-4 overflow-y-auto rounded-[20px] bg-neutral-background py-4 xl:flex">
      <section className="dang-surface w-full bg-neutral-white p-4">
        <h2 className="text-sm font-bold text-neutral-black">
          About this space
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-neutral-secondary">
          {space.description}
        </p>
        <h3 className="mt-4 text-xs font-bold text-neutral-black">
          Space Guidelines
        </h3>
        <ol className="mt-2 space-y-2">
          {space.guidelines.map((rule, i) => (
            <li
              key={rule}
              className="flex gap-2 text-xs text-neutral-secondary"
            >
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-500 text-[10px] font-bold text-white">
                {i + 1}
              </span>
              {rule}
            </li>
          ))}
        </ol>
      </section>

      <div
        className={cn(
          "flex flex-col gap-4",
          locked && "pointer-events-none select-none blur-sm",
        )}
      >
        <ModeratorsSection
          moderators={moderators}
          loading={membersEnabled && membersQuery.isLoading}
        />

        <MembersSection
          members={regularMembers}
          loading={membersEnabled && membersQuery.isLoading}
          hasMore={membersQuery.hasNextPage}
          loadingMore={membersQuery.isFetchingNextPage}
          onLoadMore={() => membersQuery.fetchNextPage()}
        />
      </div>
    </aside>
  );
});

function ModeratorsSection({
  moderators,
  loading,
}: {
  moderators: SpaceMember[];
  loading: boolean;
}) {
  if (loading && moderators.length === 0) {
    return (
      <section className="dang-surface w-full bg-neutral-white p-4">
        <h2 className="text-sm font-bold text-neutral-black">Moderated by</h2>
        <p className="mt-2 text-xs text-neutral-secondary">Loading…</p>
      </section>
    );
  }
  if (moderators.length === 0) return null;

  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <h2 className="text-sm font-bold text-neutral-black">Moderated by</h2>
      <div className="divide-y divide-neutral-border">
        {moderators.map((m) => (
          <SpaceMemberRow key={m.id} member={m} />
        ))}
      </div>
    </section>
  );
}

function MembersSection({
  members,
  loading,
  hasMore,
  loadingMore,
  onLoadMore,
}: {
  members: SpaceMember[];
  loading: boolean;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
}) {
  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <h2 className="mb-1 text-sm font-bold text-neutral-black">Members</h2>
      {loading && members.length === 0 ? (
        <p className="text-xs text-neutral-secondary">Loading…</p>
      ) : (
        <div className="divide-y divide-neutral-border">
          {members.map((m) => (
            <SpaceMemberRow key={m.id} member={m} />
          ))}
        </div>
      )}
      {hasMore ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-2 h-8 rounded-full text-primary-600"
          disabled={loadingMore}
          onClick={onLoadMore}
        >
          {loadingMore ? "Loading…" : "See more"}
        </Button>
      ) : null}
    </section>
  );
}