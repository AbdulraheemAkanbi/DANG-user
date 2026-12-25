"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MarketingThumbnail } from "@/components/ui/marketing-thumbnail";
import {
  CreditCard,
  Link2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Pencil,
  Users,
} from "lucide-react";

import {
  useFollowUserMutation,
  useUnfollowUserMutation,
} from "@/app/(app)/profile/api-requests/users";
import {
  useBlockUserMutation,
  useReportReasonsQuery,
  useReportUserMutation,
} from "@/app/(app)/profile/api-requests/safety";
import { useOpenDm } from "@/components/chat/use-open-dm";
import { mutationOnError } from "@/lib/api-error";
import { ProfileLinksPopover } from "@/components/profile/profile-links-popover";
import {
  ProfileMemberActionModal,
  type ProfileMemberAction,
} from "@/components/profile/profile-member-action-modal";
import { ProfileMoreMenu } from "@/components/profile/profile-more-menu";
import { MutualAvatarsCompact } from "@/components/sisters/mutual-avatars";
import { Avatar } from "@/components/ui/avatar";
import type { ProfileRecord } from "@/lib/profile-data";
import { profileSubpagePath } from "@/lib/profile-data";

function linkDisplayHost(url: string) {
  return url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

function profileHrefUrl(url: string) {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}
import { cn } from "@/lib/utils";

type ProfileHeaderProps = {
  profile: ProfileRecord;
  isSelf: boolean;
  viewerUserId?: string | null;
  hubChrome?: boolean;
  onFollowingChange?: (following: boolean) => void;
};

export const ProfileHeader = React.memo(function ProfileHeader({
  profile,
  isSelf,
  hubChrome = false,
  onFollowingChange,
}: ProfileHeaderProps) {
  const router = useRouter();
  const followUser = useFollowUserMutation();
  const unfollowUser = useUnfollowUserMutation();
  const blockUser = useBlockUserMutation();
  const reportUser = useReportUserMutation();
  const [following, setFollowing] = React.useState(profile.viewerFollowing ?? false);
  const [memberAction, setMemberAction] =
    React.useState<ProfileMemberAction | null>(null);
  const [memberActionOpen, setMemberActionOpen] = React.useState(false);
  const reportReasonsQuery = useReportReasonsQuery(
    memberActionOpen && memberAction === "report",
  );

  React.useEffect(() => {
    setFollowing(profile.viewerFollowing ?? false);
  }, [profile.id, profile.viewerFollowing]);

  const peopleBase = profileSubpagePath(profile, "people", isSelf);

  const openMemberAction = React.useCallback((action: ProfileMemberAction) => {
    setMemberAction(action);
    setMemberActionOpen(true);
  }, []);

  const toggleFollow = React.useCallback(() => {
    if (following) {
      openMemberAction("unfollow");
      return;
    }
    followUser.mutate(profile.id, {
      onSuccess: () => {
        setFollowing(true);
        onFollowingChange?.(true);
      },
      onError: mutationOnError("Could not follow. Try again."),
    });
  }, [following, followUser, onFollowingChange, openMemberAction, profile.id]);

  const handleMemberActionConfirm = React.useCallback(
    (payload?: { reason: string; comment?: string }) => {
      if (!memberAction) return;

      if (memberAction === "unfollow") {
        unfollowUser.mutate(profile.id, {
          onSuccess: () => {
            setFollowing(false);
            onFollowingChange?.(false);
            setMemberActionOpen(false);
          },
          onError: mutationOnError("Could not unfollow. Try again."),
        });
        return;
      }

      if (memberAction === "block") {
        blockUser.mutate(profile.id, {
          onSuccess: () => {
            setMemberActionOpen(false);
            router.back();
          },
          onError: mutationOnError("Could not block this account. Try again."),
        });
        return;
      }

      if (memberAction === "report" && payload?.reason) {
        reportUser.mutate(
          {
            userId: profile.id,
            reason: payload.reason,
            comment: payload.comment,
          },
          {
            onSuccess: () => {
              setMemberAction("report-success");
            },
            onError: mutationOnError("Could not submit report. Try again."),
          },
        );
      }
    },
    [
      blockUser,
      memberAction,
      onFollowingChange,
      profile.id,
      reportUser,
      router,
      unfollowUser,
    ],
  );

  return (
    <>
      <header className="bg-neutral-background">
        {!hubChrome ? (
          <ProfileTopBar profile={profile} onBack={() => router.back()} />
        ) : null}

        <div className="relative">
          <ProfileCoverHero profile={profile} />
        </div>

        <div className="relative pb-3 sm:pb-4">
          <div
            className={cn(
              "-mt-12 sm:-mt-14",
              !isSelf && "flex items-start justify-between",
            )}
          >
            <div className="relative inline-block shrink-0">
              <Avatar
                initials={profile.initials}
                color={profile.color}
                src={profile.avatarSrc}
                size="xl"
                className="size-[80px] border-[4px] border-neutral-background text-lg sm:size-24 sm:text-xl"
              />
            </div>
            {!isSelf ? (
              <div className="mt-[calc(3rem+14px)] shrink-0 sm:mt-[calc(3.5rem+14px)]">
                <ProfileActionButtons
                  following={following}
                  onToggleFollow={toggleFollow}
                  profile={profile}
                  followPending={followUser.isPending || unfollowUser.isPending}
                  onBlock={() => openMemberAction("block")}
                  onReport={() => openMemberAction("report")}
                />
              </div>
            ) : null}
          </div>

          {isSelf ? (
            <div className="mt-3 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <ProfileNameRow profile={profile} />
                <p className="mt-0.5 text-sm text-neutral-placeholder">
                  {profile.handle}
                </p>
                <ProfileTierPills tiers={profile.tiers} />
              </div>
              <ProfileSelfActionColumn
                profile={profile}
                peopleBase={peopleBase}
              />
            </div>
          ) : (
            <>
              <div className="mt-3">
                <ProfileNameRow profile={profile} />
                <p className="mt-0.5 text-sm text-neutral-placeholder">
                  {profile.handle}
                </p>
              </div>
              <ProfileTierPills tiers={profile.tiers} />
            </>
          )}

          <p className="mt-2 text-sm leading-relaxed text-neutral-dark">
            {profile.bio}
          </p>
          <ProfileMetaRow profile={profile} isSelf={isSelf} />
          {!isSelf ? (
            <ProfileStatsRow
              profile={profile}
              peopleBase={peopleBase}
              spacesHref={profileSubpagePath(profile, "spaces-in-common", isSelf)}
            />
          ) : null}
        </div>
      </header>

      {!isSelf ? (
        <ProfileMemberActionModal
          subject={profile}
          action={memberAction}
          open={memberActionOpen}
          onOpenChange={(open) => {
            setMemberActionOpen(open);
            if (!open) setMemberAction(null);
          }}
          onConfirm={handleMemberActionConfirm}
          pending={
            unfollowUser.isPending
            || blockUser.isPending
            || reportUser.isPending
          }
          reportReasons={reportReasonsQuery.data}
        />
      ) : null}
    </>
  );
});

function ProfileActionButtons({
  profile,
  following,
  onToggleFollow,
  followPending,
  onBlock,
  onReport,
}: {
  profile: ProfileRecord;
  following: boolean;
  onToggleFollow: () => void;
  followPending?: boolean;
  onBlock: () => void;
  onReport: () => void;
}) {
  const { openDm, isPending: dmPending } = useOpenDm();

  return (
    <div className="flex shrink-0 flex-nowrap items-center justify-end gap-1.5 sm:gap-2">
      <button
        type="button"
        onClick={onToggleFollow}
        disabled={followPending}
        className={cn(
          "h-10 shrink-0 rounded-full px-4 text-sm font-bold transition-colors disabled:opacity-60 sm:px-5",
          following
            ? "border border-neutral-border bg-neutral-white text-neutral-black hover:bg-neutral-surface"
            : "bg-primary-500 text-white hover:bg-primary-600",
        )}
      >
        {followPending ? "…" : following ? "Following" : "Follow"}
      </button>
      <button
        type="button"
        disabled={dmPending}
        onClick={() => openDm(profile.id)}
        className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-neutral-border bg-neutral-white px-3 text-sm font-bold text-neutral-black transition-colors hover:bg-neutral-surface disabled:opacity-60 max-[420px]:px-2.5 sm:px-4"
        aria-label={dmPending ? "Opening message" : "Message"}
      >
        <MessageCircle className="size-4 shrink-0" strokeWidth={1.75} />
        <span className="max-[420px]:sr-only">
          {dmPending ? "Opening…" : "Message"}
        </span>
      </button>
      <ProfileMoreMenu
        profile={profile}
        onBlock={onBlock}
        onReport={onReport}
      />
    </div>
  );
}

function ProfileTopBar({
  profile,
  onBack,
}: {
  profile: ProfileRecord;
  onBack: () => void;
}) {
  return (
    <div className="sticky top-0 z-20 flex items-center gap-2 bg-neutral-background/95 px-1 py-3 backdrop-blur">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex size-9 items-center justify-center rounded-full text-neutral-dark bg-white"
        aria-label="Go back"
      >
        <ChevronLeft className="size-5" strokeWidth={2} />
      </button>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-neutral-black">
          {profile.name}
        </p>
        <p className="text-xs text-neutral-placeholder">
          {profile.postCount} posts
        </p>
      </div>
    </div>
  );
}

function ProfileNameRow({ profile }: { profile: ProfileRecord }) {
  return (
    <h1 className="flex flex-wrap items-center gap-2 text-xl font-bold text-neutral-black">
      {profile.name}
      {profile.verified ? (
        <span className="inline-flex size-5 items-center justify-center rounded-full bg-primary-500 text-[10px] font-bold text-white">
          ✓
        </span>
      ) : null}
    </h1>
  );
}

function ProfileCoverHero({ profile }: { profile: ProfileRecord }) {
  if (profile.coverImageSrc) {
    return (
      <div className="relative h-[220px] w-full overflow-hidden rounded-[20px] bg-neutral-surface">
        <Image
          src={profile.coverImageSrc}
          alt=""
          fill
          className="object-cover"
          sizes="100vw"
          priority
        />
      </div>
    );
  }

  return (
    <MarketingThumbnail
      seed={`cover-${profile.id}`}
      className="h-[220px] w-full rounded-b-[20px]"
      sizes="100vw"
      priority
    />
  );
}

function ProfileTierPills({ tiers }: { tiers: ProfileRecord["tiers"] }) {
  const showMember = tiers.includes("member");
  const showGrowth = tiers.includes("growth");
  const showInner = tiers.includes("inner_circle");
  const showFounding = tiers.includes("founding");

  if (!showMember && !showGrowth && !showInner && !showFounding) return null;

  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {showMember && !showGrowth && !showFounding ? (
        <span className="rounded-full bg-neutral-surface px-2.5 py-0.5 text-xs font-semibold text-neutral-dark">
          Member
        </span>
      ) : null}
      {showGrowth ? (
        <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-600">
          Growth Member
        </span>
      ) : null}
      {showInner ? (
        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
          Inner Circle
        </span>
      ) : null}
      {showFounding ? (
        <span className="rounded-full bg-warning-bg px-2.5 py-0.5 text-xs font-semibold text-warning">
          Founding Member
        </span>
      ) : null}
    </div>
  );
}

function ProfileMetaRow({
  profile,
  isSelf,
}: {
  profile: ProfileRecord;
  isSelf: boolean;
}) {
  const primaryLink = profile.links[0];
  const businessHref = profileSubpagePath(profile, "business-card", isSelf);

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-secondary">
      <span className="inline-flex items-center gap-1">
        <MapPin className="size-3.5 text-neutral-placeholder" strokeWidth={1.75} />
        {profile.location}
      </span>

      {profile.links.length > 1 ? (
        <ProfileLinksPopover links={profile.links} />
      ) : primaryLink ? (
        <a
          href={profileHrefUrl(primaryLink.url)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-primary-500 transition-colors hover:text-primary-600"
        >
          <Link2 className="size-3.5 shrink-0" strokeWidth={1.75} />
          {linkDisplayHost(primaryLink.url)}
        </a>
      ) : null}

      {profile.hasBusinessCard ? (
        <Link
          href={businessHref}
          className="inline-flex items-center gap-1 font-medium text-primary-500 transition-colors hover:text-primary-600"
        >
          <CreditCard className="size-3.5 shrink-0" strokeWidth={1.75} />
          Business card
        </Link>
      ) : null}
    </div>
  );
}

function ProfileSelfActionColumn({
  profile,
  peopleBase,
}: {
  profile: ProfileRecord;
  peopleBase: string;
}) {
  return (
    <div className="flex shrink-0 flex-col items-end gap-3 pt-0.5">
      <Link
        href="/profile/edit"
        className="inline-flex h-10 items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-5 text-sm font-bold text-primary-700 hover:bg-primary-100"
      >
        <Pencil className="size-4" strokeWidth={1.75} />
        Edit Profile
      </Link>
      <div className="flex gap-2">
        <ProfileStatBox
          href={`${peopleBase}?tab=following`}
          count={profile.followingCount}
          label="Following"
        />
        <ProfileStatBox
          href={`${peopleBase}?tab=followers`}
          count={profile.followersCount}
          label="Followers"
        />
      </div>
    </div>
  );
}

function ProfileStatBox({
  href,
  count,
  label,
}: {
  href: string;
  count: number;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="dang-surface flex min-w-[88px] flex-col items-center justify-center rounded-2xl bg-neutral-white px-4 py-2.5 text-center transition-colors hover:bg-neutral-surface"
    >
      <span className="text-lg font-bold leading-tight text-neutral-black">
        {count}
      </span>
      <span className="mt-0.5 text-xs font-medium text-neutral-secondary">
        {label}
      </span>
    </Link>
  );
}

function ProfileFollowCounts({
  profile,
  peopleBase,
  className,
}: {
  profile: ProfileRecord;
  peopleBase: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-sm", className)}>
      <Link
        href={`${peopleBase}?tab=following`}
        className="hover:underline"
      >
        <span className="font-bold text-neutral-black">{profile.followingCount}</span>{" "}
        <span className="text-neutral-secondary">Following</span>
      </Link>
      <Link
        href={`${peopleBase}?tab=followers`}
        className="hover:underline"
      >
        <span className="font-bold text-neutral-black">{profile.followersCount}</span>{" "}
        <span className="text-neutral-secondary">Followers</span>
      </Link>
    </div>
  );
}

function ProfileStatsRow({
  profile,
  peopleBase,
  spacesHref,
}: {
  profile: ProfileRecord;
  peopleBase: string;
  spacesHref: string;
}) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      <ProfileFollowCounts profile={profile} peopleBase={peopleBase} />
      {profile.mutualCount > 0 ? (
        <Link
          href={`${peopleBase}?tab=mutuals`}
          className="inline-flex hover:opacity-90"
        >
          <MutualAvatarsCompact count={profile.mutualCount} className="gap-1.5" />
        </Link>
      ) : null}
      {profile.spacesInCommonCount > 0 ? (
        <Link
          href={spacesHref}
          className="inline-flex items-center gap-1 font-medium text-neutral-black hover:underline"
        >
          <Users className="size-4 text-neutral-placeholder" strokeWidth={1.75} />
          {profile.spacesInCommonCount} spaces in common
          <ChevronRight className="size-4" strokeWidth={2} />
        </Link>
      ) : null}
    </div>
  );
}