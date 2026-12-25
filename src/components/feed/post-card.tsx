"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, MessageSquare, Repeat2, Share } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { PostMediaGallery } from "@/components/feed/post-media-gallery";
import { PostLiveSessionBlock } from "@/components/feed/post-live-session-block";
import { PostMoreMenu } from "@/components/feed/post-more-menu";
import {
  postSharePayload,
  useShareSheet,
} from "@/components/share/use-share-sheet";
import { PostReactionControl } from "@/components/feed/post-reaction-control";
import { PendingPostModerationButtons } from "@/components/spaces/moderator/pending-post-moderation-buttons";
import type { FeedPost } from "@/lib/dummy-data";
import { getAvatarImageSrc } from "@/lib/marketing-images";
import { MutualAvatars } from "@/components/sisters/mutual-avatars";
import { useAuthSession } from "@/app/signin/request";
import { postAuthorProfileHref } from "@/lib/posts/post-author";
import { profileViewerFromSession } from "@/lib/profile-routes";
import { spaceLivePath } from "@/lib/live-session/paths";
import { cn } from "@/lib/utils";

/** Figma feed action row — reaction, reply, repost (not bookmark / share). */
const POST_ENGAGEMENT_ICON = "text-[#63636E]";

type PostCardProps = {
  post: FeedPost;
  className?: string;
  postHref?: string;
  spaceId?: string;
  spaceModerator?: boolean;
  /** When nested inside another surface (e.g. profile reply thread parent) */
  surface?: boolean;
  showActionDivider?: boolean;
  beforeActions?: React.ReactNode;
  footer?: React.ReactNode;
  /** Post detail page — body and actions span full card width under the author row */
  layout?: "feed" | "detail";
  showReplyPreview?: boolean;
  /** Whole card navigates to post (except menus/buttons). */
  cardNavigable?: boolean;
  replyPreviewLabel?: string;
  /** Logged-in user's profile Posts tab — heart, comment, share; repost/save in ⋯ menu */
  actionBar?: "feed" | "profile-own" | "moderation-pending";
  /** With `actionBar="moderation-pending"` — Reject / Approve on the action row. */
  onModerationReject?: () => void;
  onModerationApprove?: () => void;
  moderationActionsDisabled?: boolean;
};

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

const ANONYMOUS_DISPLAY_NAME = "Anonymous Sister";
const ANONYMOUS_AVATAR_COLOR = "#EDEBF7";

function formatDisplayTag(tag: string) {
  const t = tag.trim();
  if (!t) return t;
  return t.startsWith("#") ? t : `#${t}`;
}

/** Reply count only — names/avatars need a feed preview field from the API. */
function feedReplyPreviewLabel(replies: number) {
  if (replies <= 0) return "";
  if (replies === 1) return "1 sister replied";
  return `${replies} sisters replied`;
}

export const PostCard = React.memo(function PostCard({
  post,
  className,
  postHref,
  spaceId,
  spaceModerator = false,
  surface = true,
  showActionDivider = false,
  beforeActions,
  footer,
  layout = "feed",
  showReplyPreview = true,
  cardNavigable = false,
  replyPreviewLabel,
  actionBar = "feed",
  onModerationReject,
  onModerationApprove,
  moderationActionsDisabled = false,
}: PostCardProps) {
  const router = useRouter();
  const { data: session } = useAuthSession();
  const viewer = profileViewerFromSession(session);
  const { openShare, shareDialog } = useShareSheet();
  const href = postHref ?? `/posts/${post.id}`;
  const isSocialFeedCard = layout === "feed" && actionBar === "feed";
  const actionDivider = showActionDivider || isSocialFeedCard;
  const replyLabel =
    replyPreviewLabel ??
    (isSocialFeedCard ? feedReplyPreviewLabel(post.replies) : undefined);

  const onSharePost = React.useCallback(() => {
    openShare(postSharePayload(post, href));
  }, [href, openShare, post]);
  const profileHref = postAuthorProfileHref(post, { postHref: href, viewer });

  const onSpaceLiveJoined = React.useCallback(
    (eventId: string, liveSpaceId: string) => {
      router.push(spaceLivePath(liveSpaceId, eventId, { phase: "live" }));
    },
    [router],
  );

  const shellClass = cn(
    surface && "dang-surface",
    "bg-neutral-white px-4 py-4 transition-colors hover:bg-neutral-white/95 sm:px-5",
    className
  );

  const authorRow = (
    <PostAuthorRow
      post={post}
      profileHref={profileHref}
      avatarSize={layout === "detail" ? "lg" : "md"}
      postHref={href}
      spaceId={spaceId}
      spaceModerator={spaceModerator}
      hideSpaceSubtitle={isSocialFeedCard || Boolean(post.postedAsTeam)}
    />
  );

  const bodyBlock = (
    <>
      {post.live && (spaceId ?? post.spaceId) ? (
        <PostLiveSessionBlock
          live={post.live}
          spaceId={spaceId ?? post.spaceId!}
          variant="embedded"
          onJoinSuccess={() =>
            onSpaceLiveJoined(post.live!.eventId, spaceId ?? post.spaceId!)
          }
        />
      ) : layout === "feed" ? (
        <Link href={href} className="mt-2 block">
          <PostBody post={post} />
        </Link>
      ) : (
        <div className="mt-3 w-full">
          <PostBody post={post} textClass="text-[15px]" />
        </div>
      )}
      {beforeActions}
      <PostActionBar
        post={post}
        href={href}
        layout={layout}
        variant={actionBar === "moderation-pending" ? "feed" : actionBar}
        showActionDivider={actionDivider}
        onShare={onSharePost}
        moderationPending={actionBar === "moderation-pending"}
        onModerationReject={onModerationReject}
        onModerationApprove={onModerationApprove}
        moderationActionsDisabled={moderationActionsDisabled}
      />
      {showReplyPreview && layout === "feed" && post.replies > 0 ? (
        <Link href={href} className="mt-3 block">
          {replyLabel ? (
            <MutualAvatars count={post.replies} label={replyLabel} size="sm" />
          ) : (
            <span className="text-xs text-neutral-secondary hover:text-primary-600">
              View {post.replies} repl{post.replies === 1 ? "y" : "ies"}
            </span>
          )}
        </Link>
      ) : null}
      {footer}
    </>
  );

  const goToPost = React.useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (!cardNavigable || layout === "detail") return;
      const target = e.target as HTMLElement;
      if (target.closest("a,button,input,textarea,[role='menu'],[data-no-card-nav]")) {
        return;
      }
      router.push(href);
    },
    [cardNavigable, href, layout, router],
  );

  return (
    <article
      className={cn(shellClass, cardNavigable && layout === "feed" && "cursor-pointer")}
      onClick={goToPost}
      onKeyDown={
        cardNavigable && layout === "feed"
          ? (e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                router.push(href);
              }
            }
          : undefined
      }
      role={cardNavigable && layout === "feed" ? "link" : undefined}
      tabIndex={cardNavigable && layout === "feed" ? 0 : undefined}
    >
      {authorRow}
      {bodyBlock}
      {shareDialog}
    </article>
  );
});

function PostAuthorRow({
  post,
  profileHref,
  avatarSize,
  postHref,
  spaceId,
  spaceModerator,
  hideSpaceSubtitle,
}: {
  post: FeedPost;
  profileHref: string;
  avatarSize: "md" | "lg";
  postHref: string;
  spaceId?: string;
  spaceModerator?: boolean;
  hideSpaceSubtitle?: boolean;
}) {
  const anonymous = Boolean(post.anonymous);

  return (
    <div className="flex gap-3">
      <Link href={profileHref} className="shrink-0">
        <Avatar
          initials={anonymous ? "?" : post.author.initials}
          color={anonymous ? ANONYMOUS_AVATAR_COLOR : post.author.color}
          src={
            anonymous
              ? undefined
              : post.author.avatarSrc ?? getAvatarImageSrc(post.author.id)
          }
          size={avatarSize}
          className={
            anonymous ? "text-primary-600 font-semibold" : undefined
          }
        />
      </Link>
      <PostAuthorMeta
        post={post}
        profileHref={profileHref}
        postHref={postHref}
        spaceId={spaceId}
        spaceModerator={spaceModerator}
        hideSpaceSubtitle={hideSpaceSubtitle}
      />
    </div>
  );
}

function PostAuthorMeta({
  post,
  profileHref,
  postHref,
  spaceId,
  spaceModerator,
  hideSpaceSubtitle,
}: {
  post: FeedPost;
  profileHref: string;
  postHref: string;
  spaceId?: string;
  spaceModerator?: boolean;
  hideSpaceSubtitle?: boolean;
}) {
  const anonymous = Boolean(post.anonymous);

  return (
    <div className="min-w-0 flex-1">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <Link
              href={profileHref}
              className={cn(
                "truncate text-sm font-semibold hover:underline",
                anonymous ? "text-primary-600" : "text-neutral-black"
              )}
            >
              {anonymous ? ANONYMOUS_DISPLAY_NAME : post.author.name}
            </Link>
            {!anonymous && post.verified ? (
              <span
                className="inline-flex size-4 items-center justify-center rounded-full bg-primary-500 text-[9px] font-bold text-white"
                aria-label="Verified"
              >
                ✓
              </span>
            ) : null}
            {!anonymous && post.postedAsTeam ? (
              <Badge className="bg-neutral-surface px-2 py-0 text-[10px] text-neutral-secondary">
                Team
              </Badge>
            ) : null}
            {!anonymous && post.isModerator ? (
              <Badge variant="brand" className="px-2 py-0 text-[10px]">
                Moderator
              </Badge>
            ) : null}
          </div>
          {anonymous ? (
            <p className="mt-0.5 truncate text-xs text-neutral-placeholder">
              {post.space ? (
                <>
                  Posted to {post.space}
                  {post.timeAgo ? (
                    <>
                      <span className="text-neutral-muted"> · </span>
                      {post.timeAgo}
                    </>
                  ) : null}
                </>
              ) : (
                post.timeAgo
              )}
            </p>
          ) : (
            <>
              <p className="mt-0.5 truncate text-xs text-neutral-placeholder">
                {post.postedAsTeam ? "Team post" : post.author.handle}
                {post.timeAgo ? (
                  <>
                    <span className="text-neutral-muted"> · </span>
                    {post.timeAgo}
                  </>
                ) : null}
              </p>
              {post.space && !hideSpaceSubtitle ? (
                <p className="mt-0.5 text-xs text-primary-600">{post.space}</p>
              ) : null}
            </>
          )}
        </div>
        <PostMoreMenu
          post={post}
          postHref={postHref}
          spaceId={spaceId}
          spaceModerator={spaceModerator}
        />
      </div>
    </div>
  );
}

function PostBody({
  post,
  textClass,
}: {
  post: FeedPost;
  textClass?: string;
}) {
  return (
    <>
      <p
        className={cn(
          "leading-relaxed text-neutral-dark",
          textClass ?? "text-sm"
        )}
      >
        {post.body}
      </p>
      {post.tags.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="brand">
              {formatDisplayTag(tag)}
            </Badge>
          ))}
        </div>
      ) : null}
      <PostMediaGallery
        urls={post.mediaUrls ?? (post.mediaUrl ? [post.mediaUrl] : [])}
      />
    </>
  );
}

function PostActionBar({
  post,
  href,
  layout,
  variant,
  showActionDivider,
  onShare,
  moderationPending,
  onModerationReject,
  onModerationApprove,
  moderationActionsDisabled,
}: {
  post: FeedPost;
  href: string;
  layout: "feed" | "detail";
  variant: "feed" | "profile-own";
  showActionDivider: boolean;
  onShare?: () => void;
  moderationPending?: boolean;
  onModerationReject?: () => void;
  onModerationApprove?: () => void;
  moderationActionsDisabled?: boolean;
}) {
  const detail = layout === "detail";
  const reactionCountLabel = formatCount(post.likes);
  const profileOwn = variant === "profile-own" && !detail;

  if (moderationPending) {
    return (
      <div
        className={cn(
          "mt-3 flex w-full items-center justify-between gap-2 text-neutral-placeholder",
          showActionDivider && "border-t border-neutral-border pt-3",
        )}
      >
        <div className="flex min-w-0 items-center gap-1">
          <PostReactionControl
            post={post}
            countLabel={reactionCountLabel}
            inactiveClassName={POST_ENGAGEMENT_ICON}
          />
          <Action
            icon={MessageSquare}
            label={formatCount(post.replies)}
            href={href}
            tone="engagement"
          />
        </div>
        {onModerationReject && onModerationApprove ? (
          <PendingPostModerationButtons
            onReject={onModerationReject}
            onApprove={onModerationApprove}
            disabled={moderationActionsDisabled}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex w-full items-center text-neutral-placeholder",
        profileOwn ? "justify-start gap-3" : "justify-between gap-2",
        showActionDivider
          ? "mt-3 border-t border-neutral-border pt-3"
          : "mt-3"
      )}
    >
      {profileOwn ? (
        <div className="flex min-w-0 flex-wrap items-center gap-1 sm:gap-3">
          <PostReactionControl
            post={post}
            countLabel={reactionCountLabel}
            inactiveClassName={POST_ENGAGEMENT_ICON}
          />
          <Action
            icon={MessageSquare}
            label={formatCount(post.replies)}
            href={href}
            tone="engagement"
          />
          <Action
            icon={Share}
            label="Share"
            onClick={onShare}
            stopCardNav
          />
        </div>
      ) : detail ? (
        <>
          <PostReactionControl
            post={post}
            countLabel={reactionCountLabel}
            detail
            inactiveClassName={POST_ENGAGEMENT_ICON}
          />
          <Action icon={MessageSquare} label="Reply" href={href} tone="engagement" />
          <Action icon={Repeat2} label="Repost" tone="engagement" />
          <Action icon={Bookmark} label="Save" />
          <Action
            icon={Share}
            label="Share"
            className="hidden sm:inline-flex"
            onClick={onShare}
            stopCardNav
          />
        </>
      ) : (
        <>
          <div className="flex items-center gap-1">
            <PostReactionControl
              post={post}
              countLabel={reactionCountLabel}
              inactiveClassName={POST_ENGAGEMENT_ICON}
            />
            <Action
              icon={MessageSquare}
              label={formatCount(post.replies)}
              href={href}
              tone="engagement"
            />
            <Action
              icon={Repeat2}
              label={formatCount(post.reposts)}
              tone="engagement"
            />
          </div>
          <div className="flex items-center gap-1">
            <Action icon={Bookmark} label="" />
            <Action
              icon={Share}
              label=""
              onClick={onShare}
              stopCardNav
            />
          </div>
        </>
      )}
    </div>
  );
}

function Action({
  icon: Icon,
  label,
  href,
  className,
  onClick,
  stopCardNav,
  active,
  tone = "default",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href?: string;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
  stopCardNav?: boolean;
  active?: boolean;
  tone?: "default" | "engagement";
}) {
  const content = (
    <>
      <Icon className={cn("size-4", active && "fill-current")} />
      {label ? <span className="text-xs font-medium">{label}</span> : null}
    </>
  );
  const classes = cn(
    "inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors hover:bg-neutral-surface hover:text-neutral-dark",
    active
      ? "text-primary-500"
      : tone === "engagement"
        ? POST_ENGAGEMENT_ICON
        : "text-neutral-placeholder",
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={classes}
      onClick={onClick}
      {...(stopCardNav ? { "data-no-card-nav": true } : {})}
    >
      {content}
    </button>
  );
}
