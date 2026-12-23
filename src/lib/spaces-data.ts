import type { FeedPost } from "@/lib/dummy-data";
import { FEED_POSTS } from "@/lib/dummy-data";

export type SpaceListItem = {
  id: string;
  slug: string;
  name: string;
  category: string;
  memberCount: string;
  coverTone: string;
  imageUrl?: string;
  isMember?: boolean;
  applicationPending?: boolean;
  isPrivate?: boolean;
  spaceType?: "channel" | "circle";
  moderators?: SpaceMember[];
};

export type SpaceMember = {
  id: string;
  name: string;
  handle: string;
  bio?: string;
  initials: string;
  color: string;
  avatarUrl?: string;
  role?: "moderator";
};

export type SpaceMeetingMemberPreview = {
  id: string;
  name: string;
  initials: string;
  color: string;
  avatarUrl?: string;
};

export type SpaceMeeting = {
  eventId: string;
  title: string;
  hostName: string;
  scheduleLabel: string;
  /** ISO start time when API provides it (for sorting / day badges). */
  startsAt?: string;
  state: string;
  interestedCount: number;
  interestedMembers: SpaceMeetingMemberPreview[];
  remindMe: boolean;
};

export type SpaceMemberRole = "MEMBER" | "MODERATOR";

export type SpaceDetail = SpaceListItem & {
  /** Backend space UUID (same as `id`; sent as `spaceId` on create post). */
  spaceId?: string;
  tagline: string;
  description: string;
  guidelines: string[];
  spaceType?: "channel" | "circle";
  isPrivate?: boolean;
  isMember?: boolean;
  applicationPending?: boolean;
  moderators?: SpaceMember[];
  myRole?: SpaceMemberRole;
  pendingPostCount?: number | null;
};

export function isSpaceModerator(
  space: Pick<SpaceDetail, "myRole"> | null | undefined,
): boolean {
  return space?.myRole === "MODERATOR";
}

export const SPACE_CATEGORIES = [
  "All",
  "Finances",
  "Business",
  "Networking",
  "Social",
] as const;

export const SPACES_LIST: SpaceListItem[] = Array.from({ length: 9 }, (_, i) => ({
  id: `space-${i + 1}`,
  slug: i === 0 ? "wealth-building" : `space-${i + 1}`,
  name: "Wealth Building",
  category: "Finance",
  memberCount: "5.2k members",
  coverTone: "bg-gradient-to-br from-primary-100 to-primary-300",
}));

export const WEALTH_BUILDING: SpaceDetail = {
  id: "wealth-building",
  slug: "wealth-building",
  name: "Wealth Building",
  category: "Finance",
  tagline: "Stewardship, abundance, and financial freedom",
  memberCount: "2.8k Members",
  description:
    "This is a place for women entrepreneurs, business owners, and founders to connect, share insights, and grow their ventures together.",
  guidelines: [
    "Be respectful and supportive",
    "Stay on topic",
    "No spam or self-promotion",
    "Keep conversations constructive",
  ],
  coverTone: "bg-gradient-to-br from-[#8B7355] via-[#A68B6E] to-[#C4A882]",
};

export const SPACE_MODERATORS: SpaceMember[] = [
  {
    id: "m1",
    name: "Nkechi Okonkwo",
    handle: "@Nkech_!",
    initials: "N",
    color: "#C4A484",
    role: "moderator",
  },
];

export const SPACE_MEMBERS: SpaceMember[] = [
  {
    id: "mem1",
    name: "Nkechi Okonkwo",
    handle: "@Nkech_!",
    bio: "Product designer. Coffee enthusiast.",
    initials: "N",
    color: "#C4A484",
  },
  {
    id: "mem2",
    name: "Nkechi Okonkwo",
    handle: "@Nkech_!",
    bio: "Building soft systems for founders.",
    initials: "N",
    color: "#EB7B5E",
  },
  {
    id: "mem3",
    name: "Nkechi Okonkwo",
    handle: "@Nkech_!",
    bio: "Finance & wellness advocate.",
    initials: "N",
    color: "#3EAA88",
  },
];

export const SPACE_FEED_POSTS: FeedPost[] = FEED_POSTS;

export function getSpaceBySlug(slug: string): SpaceDetail | null {
  if (slug === "wealth-building") return WEALTH_BUILDING;
  const item = SPACES_LIST.find((s) => s.slug === slug);
  if (!item) return null;
  return { ...WEALTH_BUILDING, slug: item.slug, name: item.name };
}