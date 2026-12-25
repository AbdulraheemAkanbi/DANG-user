"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";

import { usePostThreadInfiniteQuery } from "@/app/(app)/community/api-requests";
import {
  useFollowUserMutation,
  usePublicProfileQuery,
  useUnfollowUserMutation,
} from "@/app/(app)/profile/api-requests/users";
import { useUserGroupsInCommonQuery } from "@/app/(app)/profile/api-requests/relationships";
import { useAuthSession } from "@/app/signin/request";
import {
  AppAsideFeedFallback,
  asideRailSurfaceClassName,
} from "@/components/app/app-aside-feed-fallback";
import { AsideSearch } from "@/components/app/aside-search";
import { ProfileMutualFriendsAside } from "@/components/profile/profile-mutual-friends-aside";
import { PostThreadAsideSkeleton } from "@/components/ui/content-skeleton";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { handleApiError } from "@/lib/api-error";
import {
  profileHref,
  profileSubpagePath,
  type ProfileRecord,
} from "@/lib/profile-data";
import { postMemberAuthorId } from "@/lib/posts/post-author";
import { profileSpaceAsideMetaLine } from "@/lib/users/relationship-normalize";
import type { ProfileSpaceItem } from "@/types/profile-relationships";

type PostThreadAsideProps = {
  postId: string;
};

export const PostThreadAside = React.memo(function PostThreadAside({
  postId,
}: PostThreadAsideProps) {
  const threadQuery = usePostThreadInfiniteQuery(postId);
  const post = threadQuery.data?.pages[0]?.post;
  const { data: session } = useAuthSession();
  const viewerId = session?.id ?? null;

  const authorId = post ? postMemberAuthorId(post) : null;
  const isSelf =
    authorId && viewerId ? authorId === viewerId : false;
  const showAuthorRail = Boolean(authorId) && !isSelf;

  const profileQuery = usePublicProfileQuery(showAuthorRail ? authorId : null);
  const groupsQuery = useUserGroupsInCommonQuery(
    showAuthorRail ? authorId : null,
    showAuthorRail,
  );

  const profile = profileQuery.data;
  const spaces = (groupsQuery.data ?? []).slice(0, 3);
  const spacesSeeAllCount =
    (profile?.spacesInCommonCount ?? 0) > 0
      ? profile!.spacesInCommonCount
      : (groupsQuery.data?.length ?? 0);

  const authorReady = showAuthorRail && Boolean(profile);
  const authorLoading =
    !authorReady &&
    (threadQuery.isPending ||
      (threadQuery.isFetching && !post) ||
      (showAuthorRail &&
        (profileQuery.isPending || profileQuery.isFetching)));
  const feedFallback = !authorReady && !authorLoading;

  return (
    <aside className={asideRailSurfaceClassName}>
      <AsideSearch />

      {authorLoading ? <PostThreadAsideSkeleton /> : null}

      {authorReady && profile ? (
        <>
          <PostThreadAuthorCard profile={profile} />
          <PostThreadSpacesInCommon
            profile={profile}
            spaces={spaces}
            loading={groupsQuery.isPending}
            seeAllCount={spacesSeeAllCount}
          />
          <ProfileMutualFriendsAside profile={profile} userId={profile.id} />
        </>
      ) : null}

      {feedFallback ? <AppAsideFeedFallback includeSearch={false} /> : null}
    </aside>
  );
});

function PostThreadAuthorCard({ profile }: { profile: ProfileRecord }) {
  const followUser = useFollowUserMutation();
  const unfollowUser = useUnfollowUserMutation();
  const [following, setFollowing] = React.useState(
    profile.viewerFollowing ?? false,
  );

  React.useEffect(() => {
    setFollowing(profile.viewerFollowing ?? false);
  }, [profile.id, profile.viewerFollowing]);

  const onFollowToggle = React.useCallback(async () => {
    const next = !following;
    setFollowing(next);
    try {
      if (next) {
        await followUser.mutateAsync(profile.id);
        toast.success(`Following ${profile.name.split(" ")[0] ?? "member"}`);
      } else {
        await unfollowUser.mutateAsync(profile.id);
        toast.success("Unfollowed");
      }
    } catch (error) {
      setFollowing(!next);
      handleApiError(error, {
        fallback: next ? "Could not follow." : "Could not unfollow.",
      });
    }
  }, [following, followUser, unfollowUser, profile.id, profile.name]);

  const href = profileHref(profile);

  return (
    <section className="dang-surface bg-neutral-white p-4">
      <div className="flex items-start gap-3">
        <Link href={href} className="shrink-0">
          <Avatar
            initials={profile.initials}
            color={profile.color}
            src={profile.avatarSrc}
            size="lg"
            className="size-14 text-base"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={href} className="block truncate text-sm font-bold text-neutral-black hover:underline">
            {profile.name}
          </Link>
          <p className="truncate text-xs text-neutral-secondary">{profile.handle}</p>
          {profile.role ? (
            <p className="mt-1 line-clamp-2 text-xs text-neutral-placeholder">
              {profile.role}
            </p>
          ) : null}
        </div>
      </div>
      <Button
        type="button"
        variant={following ? "outline" : "brand"}
        size="sm"
        className="mt-4 h-9 w-full rounded-full text-xs font-bold"
        disabled={followUser.isPending || unfollowUser.isPending}
        onClick={() => void onFollowToggle()}
      >
        {following ? "Following" : "Follow"}
      </Button>
    </section>
  );
}

function PostThreadSpacesInCommon({
  profile,
  spaces,
  loading,
  seeAllCount,
}: {
  profile: ProfileRecord;
  spaces: ProfileSpaceItem[];
  loading: boolean;
  seeAllCount: number;
}) {
  const spacesHref = profileSubpagePath(profile, "spaces-in-common", false);

  return (
    <section className="dang-surface bg-neutral-white p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-neutral-black">Spaces in common</h2>
        {seeAllCount > 0 ? (
          <Link
            href={spacesHref}
            className="shrink-0 text-sm font-medium text-primary-500 transition-colors hover:text-primary-600"
          >
            See all {seeAllCount}
          </Link>
        ) : null}
      </div>
      {loading ? (
        <div className="h-20 animate-pulse rounded-xl bg-neutral-surface" />
      ) : spaces.length === 0 ? (
        <p className="text-sm text-neutral-secondary">No spaces in common yet.</p>
      ) : (
        <ul className="space-y-3">
          {spaces.map((space) => (
            <li key={space.id}>
              <Link
                href={`/spaces/${space.id}`}
                className="flex items-center gap-3 rounded-xl transition-colors hover:bg-neutral-surface/80"
              >
                <span
                  className={`size-12 shrink-0 rounded-xl ${space.coverTone}`}
                />
                <div className="min-w-0 flex-1 py-0.5">
                  <p className="truncate text-sm font-bold text-neutral-black">
                    {space.name}
                  </p>
                  <p className="truncate text-xs text-neutral-secondary">
                    {profileSpaceAsideMetaLine(space)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}