export type PostAudienceAllSisters = {
  kind: "all-sisters";
  label: string;
};

export type PostAudienceCommunity = {
  kind: "community";
  id: string;
  spaceId?: string;
  label: string;
  meta: string;
  coverTone: string;
};

export type PostAudience = PostAudienceAllSisters | PostAudienceCommunity;

export const ALL_SISTERS_AUDIENCE: PostAudienceAllSisters = {
  kind: "all-sisters",
  label: "All Sisters",
};

/** Filled when member communities API is wired into create post. */
export const POST_AUDIENCE_COMMUNITIES: PostAudienceCommunity[] = [];

export function audienceFromSpace(space: {
  slug: string;
  name: string;
  category: string;
  memberCount: string;
  coverTone: string;
  spaceId?: string;
}): PostAudienceCommunity {
  return {
    kind: "community",
    id: space.slug,
    spaceId: space.spaceId ?? space.slug,
    label: space.name,
    meta: `${space.memberCount} • ${space.category}`,
    coverTone: space.coverTone,
  };
}

export function audienceSpaceId(audience: PostAudience): string | undefined {
  if (audience.kind === "all-sisters") return undefined;
  return audience.spaceId;
}

/** Anonymous posts may need moderation before they appear. */
export function showAnonymousPrivacyNotice(anonymous: boolean): boolean {
  return anonymous;
}

export function anonymousPrivacyNoticeMessage(audience: PostAudience): string {
  if (audience.kind === "community") {
    return "Your identity stays private. A moderator will review your post before it is shared with the community.";
  }
  return "Your identity stays private. Your post may be reviewed before it is shared with All Sisters.";
}

/** Shown for all posts in a space (Figma: posts require approval). */
export const SPACE_POST_APPROVAL_NOTICE = {
  title: "Posts require approval",
  body: "Your post will be reviewed by a space admin or moderator before it becomes visible to members.",
} as const;