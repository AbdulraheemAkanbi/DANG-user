"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, FileQuestion, SearchX, Users } from "lucide-react";

import { useUserMutualsInfiniteQuery } from "@/app/(app)/profile/api-requests/relationships";
import {
  useFollowUserMutation,
  useUnfollowUserMutation,
  useUserFollowersQuery,
  useUserFollowingQuery,
} from "@/app/(app)/profile/api-requests/users";
import { SisterListRow } from "@/components/sisters/sister-list-row";
import { SisterPageHeader } from "@/components/sisters/sister-page-header";
import { SisterSearchInput } from "@/components/sisters/sister-search-input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import type { ProfileRecord } from "@/lib/profile-data";
import { profileHref, profileSubpagePath } from "@/lib/profile-data";
import { getApiErrorMessage, mutationOnError } from "@/lib/api-error";
import { connectionUserToSisterProfile } from "@/lib/users/normalize";
import type { NormalizedConnectionUser } from "@/types/users";

export type ConnectionsTab = "followers" | "following" | "mutuals";

function parseConnectionsTab(value: string | null): ConnectionsTab {
  if (value === "following") return "following";
  if (value === "mutuals") return "mutuals";
  return "followers";
}

type ProfileConnectionsViewProps = {
  profile: ProfileRecord;
  isSelf: boolean;
  userId: string;
  viewerUserId?: string | null;
};

export function ProfileConnectionsView({
  profile,
  isSelf,
  userId,
  viewerUserId,
}: ProfileConnectionsViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const tab = parseConnectionsTab(
    isSelf && tabParam === "mutuals" ? "followers" : tabParam,
  );

  const [query, setQuery] = React.useState("");
  const [debouncedQuery, setDebouncedQuery] = React.useState("");

  React.useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(id);
  }, [query]);

  const followersQuery = useUserFollowersQuery(
    tab === "followers" ? userId : null,
    debouncedQuery,
  );
  const followingQuery = useUserFollowingQuery(
    tab === "following" ? userId : null,
    debouncedQuery,
  );
  const mutualsQuery = useUserMutualsInfiniteQuery(
    tab === "mutuals" && !isSelf ? userId : null,
    debouncedQuery,
    tab === "mutuals" && !isSelf,
  );

  const activeQuery =
    tab === "followers"
      ? followersQuery
      : tab === "following"
        ? followingQuery
        : mutualsQuery;

  const items = React.useMemo(() => {
    return activeQuery.data?.pages.flatMap((page) => page.items) ?? [];
  }, [activeQuery.data?.pages]);

  const setTab = React.useCallback(
    (next: ConnectionsTab) => {
      router.replace(
        `${profileSubpagePath(profile, "people", isSelf)}?tab=${next}`,
      );
    },
    [profile, isSelf, router],
  );

  const firstName = profile.name.split(" ")[0];
  const title =
    tab === "mutuals"
      ? "Mutual friends"
      : tab === "followers"
        ? "Followers"
        : "Following";
  const subtitle =
    tab === "mutuals"
      ? profile.mutualCount > 0
        ? `You and ${firstName} both follow ${profile.mutualCount} people`
        : `No mutual friends with ${firstName} yet`
      : tab === "followers"
        ? isSelf
          ? `You have ${profile.followersCount} followers`
          : `${firstName} has ${profile.followersCount} followers`
        : isSelf
          ? `You follow ${profile.followingCount} people`
          : `${firstName} follows ${profile.followingCount} people`;

  const trimmedQuery = debouncedQuery.trim();
  const hasSearch = trimmedQuery.length > 0;

  const emptyCopy = React.useMemo(() => {
    if (hasSearch) {
      return {
        title: "No people found",
        description: `Nothing matched “${trimmedQuery}”. Try another name or @handle.`,
      };
    }
    if (tab === "followers") {
      return isSelf
        ? {
            title: "No followers yet",
            description: "When sisters follow you, they’ll show up here.",
          }
        : {
            title: "No followers yet",
            description: `${firstName} doesn’t have any followers yet.`,
          };
    }
    if (tab === "following") {
      return isSelf
        ? {
            title: "Not following anyone yet",
            description: "Find sisters to follow from Sisters Near You or search.",
          }
        : {
            title: "Not following anyone yet",
            description: `${firstName} isn’t following anyone yet.`,
          };
    }
    return {
      title: "No mutual friends yet",
      description: `You and ${firstName} don’t share any follows yet.`,
    };
  }, [firstName, hasSearch, isSelf, tab, trimmedQuery]);

  return (
    <div className="min-h-full w-full bg-neutral-background pb-8">
      <SisterPageHeader
        title={title}
        subtitle={subtitle}
        backHref={profileHref(profile, isSelf)}
        className="px-0 sm:px-0"
        trailing={
          <button
            type="button"
            className="inline-flex h-9 items-center gap-1 rounded-full border border-neutral-border bg-neutral-white px-3 text-sm font-medium text-neutral-dark"
          >
            Recent first
            <ChevronDown className="size-4" strokeWidth={2} />
          </button>
        }
      />

      <div className="mt-4 flex gap-2">
        <ConnectionsTabPill
          active={tab === "followers"}
          onClick={() => setTab("followers")}
        >
          Followers
        </ConnectionsTabPill>
        <ConnectionsTabPill
          active={tab === "following"}
          onClick={() => setTab("following")}
        >
          Following
        </ConnectionsTabPill>
        {!isSelf ? (
          <ConnectionsTabPill
            active={tab === "mutuals"}
            onClick={() => setTab("mutuals")}
          >
            Mutual friends
          </ConnectionsTabPill>
        ) : null}
      </div>

      <div className="mt-4">
        <SisterSearchInput
          value={query}
          onChange={setQuery}
          onClear={() => setQuery("")}
          placeholder="Search people"
        />
      </div>

      <div className="mt-4 space-y-3">
        {activeQuery.isPending ? (
          <div className="h-24 animate-pulse rounded-2xl bg-neutral-surface" />
        ) : activeQuery.isError ? (
          <EmptyState
            compact
            icon={FileQuestion}
            title="Couldn’t load people"
            description={getApiErrorMessage(
              activeQuery.error,
              "Try again in a moment.",
            )}
          />
        ) : items.length === 0 ? (
          <EmptyState
            compact
            icon={hasSearch ? SearchX : Users}
            title={emptyCopy.title}
            description={emptyCopy.description}
            actions={
              hasSearch ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2 rounded-full"
                  onClick={() => setQuery("")}
                >
                  Clear search
                </Button>
              ) : undefined
            }
          />
        ) : (
          items.map((connection) => (
            <ConnectionRow
              key={connection.id}
              connection={connection}
              showFollow={connection.id !== viewerUserId}
            />
          ))
        )}
      </div>

      {activeQuery.hasNextPage ? (
        <Button
          variant="outline"
          className="mt-4 w-full rounded-full"
          disabled={activeQuery.isFetchingNextPage}
          onClick={() => activeQuery.fetchNextPage()}
        >
          {activeQuery.isFetchingNextPage ? "Loading…" : "Load more"}
        </Button>
      ) : null}
    </div>
  );
}

function ConnectionsTabPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "rounded-full bg-primary-500 px-4 py-1.5 text-sm font-medium text-white"
          : "rounded-full border border-neutral-border bg-neutral-white px-4 py-1.5 text-sm font-medium text-neutral-dark"
      }
    >
      {children}
    </button>
  );
}

function ConnectionRow({
  connection,
  showFollow,
}: {
  connection: NormalizedConnectionUser;
  showFollow: boolean;
}) {
  const followUser = useFollowUserMutation();
  const unfollowUser = useUnfollowUserMutation();
  const [following, setFollowing] = React.useState(connection.following ?? false);

  React.useEffect(() => {
    setFollowing(connection.following ?? false);
  }, [connection.id, connection.following]);

  const sister = connectionUserToSisterProfile({ ...connection, following });

  const onFollowToggle = React.useCallback(() => {
    if (following) {
      unfollowUser.mutate(connection.id, {
        onSuccess: () => setFollowing(false),
        onError: mutationOnError("Could not unfollow. Try again."),
      });
      return;
    }
    followUser.mutate(connection.id, {
      onSuccess: () => setFollowing(true),
      onError: mutationOnError("Could not follow. Try again."),
    });
  }, [connection.id, followUser, following, unfollowUser]);

  return (
    <SisterListRow
      sister={sister}
      showFollowAction={showFollow}
      onFollowToggle={onFollowToggle}
      followPending={followUser.isPending || unfollowUser.isPending}
    />
  );
}