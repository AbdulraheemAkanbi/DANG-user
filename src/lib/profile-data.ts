import type { FeedPost } from "@/lib/dummy-data";
import { CURRENT_USER, FEED_POSTS } from "@/lib/dummy-data";
import type { SisterProfile } from "@/lib/sisters-data";
import { SISTER_PROFILES } from "@/lib/sisters-data";

export type ProfileTier = "member" | "growth" | "founding" | "inner_circle";

export type ProfileMembershipBadge = {
  id: string;
  title: string;
  subtitle: string;
  variant: ProfileTier;
};

export type ProfileAboutDetails = {
  /** Long-form copy for the About tab (header uses `bio`). */
  aboutParagraph: string;
  website?: string;
  businessLine?: string;
  interests: string[];
  membershipBadges: ProfileMembershipBadge[];
};

export type ProfileLink = {
  id: string;
  label: string;
  url: string;
};

export type ProfileRecord = {
  id: string;
  handleSlug: string;
  name: string;
  handle: string;
  role: string;
  bio: string;
  location: string;
  joined: string;
  initials: string;
  color: string;
  avatarSrc?: string;
  coverImageSrc?: string;
  verified: boolean;
  tiers: ProfileTier[];
  links: ProfileLink[];
  followingCount: number;
  followersCount: number;
  mutualCount: number;
  spacesInCommonCount: number;
  postCount: number;
  coverClass: string;
  businessCardTitle: string;
  businessCardSubtitle: string;
  hasBusinessCard: boolean;
  about?: ProfileAboutDetails;
  faithTradition?: string;
  /** Viewer follows this profile */
  viewerFollowing?: boolean;
};

const AMY_ABOUT: ProfileAboutDetails = {
  aboutParagraph:
    "Tech lead by day, community builder always. I'm passionate about helping women grow careers and wealth through honest conversations, mentorship and showing up for each other. Currently building Amara Skins — clean beauty for African skin.",
  website: "amyjohnson.co",
  businessLine: "Amara Skins — Founder & CEO",
  interests: [
    "Career",
    "Business",
    "Leadership",
    "Wellness",
    "Technology",
    "Faith",
  ],
  membershipBadges: [
    {
      id: "growth",
      title: "Growth Member",
      subtitle: "Since Jan 2025",
      variant: "growth",
    },
    {
      id: "inner",
      title: "Inner Circle",
      subtitle: "187 members",
      variant: "inner_circle",
    },
    {
      id: "founding",
      title: "Founding Member",
      subtitle: "One of the first 500",
      variant: "founding",
    },
  ],
};

const AMARA_ABOUT: ProfileAboutDetails = {
  aboutParagraph:
    "Tech lead by day, community builder always. I'm passionate about helping women grow careers and wealth through honest conversations, mentorship and showing up for each other. Currently building Amara Skins — clean beauty for African skin.",
  website: "amarajohnson.co",
  businessLine: "Amara Skins — Founder & CEO",
  interests: ["Career", "Business", "Wellness", "Technology", "Community"],
  membershipBadges: [
    {
      id: "growth",
      title: "Growth Member",
      subtitle: "Since Jan 2025",
      variant: "growth",
    },
    {
      id: "inner",
      title: "Inner Circle",
      subtitle: "187 members",
      variant: "inner_circle",
    },
    {
      id: "founding",
      title: "Founding Member",
      subtitle: "One of the first 500",
      variant: "founding",
    },
  ],
};

export const AMARA_PROFILE: ProfileRecord = {
  id: "amara",
  handleSlug: "amara.j",
  name: "Amara Johnson",
  handle: "@amara.j",
  role: "Tech Lead",
  bio: "Building in community | Tech Lead | Wellness advocate. Obsessed with storytelling, strategy, and sisterhood.",
  location: "Lagos, Nigeria",
  joined: "Joined January 2025",
  initials: "A",
  color: "#C4A484",
  verified: true,
  tiers: ["growth", "inner_circle", "founding"],
  about: AMARA_ABOUT,
  links: [
    { id: "1", label: "Amara Skins", url: "amaraskins.com" },
    { id: "2", label: "Newsletter", url: "amarajohnson.substack.com" },
    { id: "3", label: "Portfolio", url: "amarajohnson.co" },
  ],
  followingCount: 504,
  followersCount: 236,
  mutualCount: 58,
  spacesInCommonCount: 5,
  postCount: 248,
  coverClass:
    "bg-gradient-to-br from-primary-400 via-primary-500 to-[#B8A8E8]",
  businessCardTitle: "Business card",
  businessCardSubtitle: "Amara Skins • Clean beauty",
  hasBusinessCard: true,
  viewerFollowing: false,
};

export const AMY_PROFILE: ProfileRecord = {
  id: "me",
  handleSlug: "amy.j",
  name: CURRENT_USER.name,
  handle: CURRENT_USER.handle,
  role: "Tech Lead",
  bio: "Building in community | Tech Lead | Wellness advocate. Obsessed with storytelling, strategy, and sisterhood.",
  location: "Lagos, Nigeria",
  joined: "Joined January 2025",
  initials: CURRENT_USER.initials,
  color: CURRENT_USER.color,
  avatarSrc: CURRENT_USER.avatarSrc,
  verified: true,
  tiers: ["growth", "inner_circle", "founding"],
  links: [{ id: "1", label: "Website", url: "amyjohnson.co" }],
  about: AMY_ABOUT,
  followingCount: 504,
  followersCount: 236,
  mutualCount: 0,
  spacesInCommonCount: 5,
  postCount: 84,
  coverClass: "bg-gradient-to-br from-secondary-200 via-primary-300 to-primary-500",
  businessCardTitle: "Business card",
  businessCardSubtitle: "Amy Johnson • Product design",
  hasBusinessCard: true,
};

const PROFILES: ProfileRecord[] = [AMARA_PROFILE, AMY_PROFILE];

export function getProfileBySlug(slug: string): ProfileRecord | undefined {
  const normalized = slug.replace(/^@/, "").toLowerCase();
  return PROFILES.find((p) => p.handleSlug.toLowerCase() === normalized);
}

export type ProfileSubpage = "people" | "business-card" | "spaces-in-common";

/** Logged-in user hub; others use `/profile/{handleSlug}`. */
export function profilePath(profile: ProfileRecord, isSelf = false): string {
  if (isSelf) return "/profile";
  return `/profile/${profile.handleSlug}`;
}

export function profileSubpagePath(
  profile: ProfileRecord,
  subpage: ProfileSubpage,
  isSelf = false,
): string {
  if (isSelf) return `/profile/${subpage}`;
  return `/profile/${profile.handleSlug}/${subpage}`;
}

/** @deprecated use profilePath — kept as alias for existing imports */
export function profileHref(profile: ProfileRecord, isSelf = false): string {
  return profilePath(profile, isSelf);
}

export const PROFILE_SELF_SLUG = AMY_PROFILE.handleSlug;

export function isSelfProfile(
  profile: ProfileRecord,
  viewerUserId?: string | null,
): boolean {
  if (viewerUserId) return profile.id === viewerUserId;
  return profile.id === "me";
}

export function sisterToConnectionRow(
  sister: SisterProfile
): SisterProfile {
  return sister;
}

export const PROFILE_CONNECTIONS: SisterProfile[] = SISTER_PROFILES;

export const SPACES_IN_COMMON = [
  {
    id: "1",
    slug: "wealth-building",
    name: "Wealth Building",
    memberCount: "5.2k members",
    category: "Finance",
  },
  {
    id: "2",
    slug: "entrepreneurship",
    name: "Entrepreneurship",
    memberCount: "1.8k members",
    category: "Business",
  },
  {
    id: "3",
    slug: "career-development",
    name: "Career Development",
    memberCount: "2.1k members",
    category: "Career",
  },
  {
    id: "4",
    slug: "soft-life",
    name: "Soft Life Systems",
    memberCount: "900 members",
    category: "Lifestyle",
  },
  {
    id: "5",
    slug: "money-room",
    name: "Money in the Room",
    memberCount: "3.4k members",
    category: "Finance",
  },
] as const;

export const SPACES_THEY_HAVE = [
  {
    id: "lm",
    name: "Lagos Money Circle",
    meta: "5.2k members • Finance",
  },
  {
    id: "wit",
    name: "Women in Tech Summit",
    meta: "Event • Community",
  },
  {
    id: "founders",
    name: "Mainland Founders",
    meta: "1.1k members • Business",
  },
] as const;

export const PROFILE_MEDIA_TILES = [
  "bg-gradient-to-br from-primary-400 to-primary-600",
  "bg-gradient-to-br from-[#5B8FD4] to-[#3A6FA8]",
  "bg-gradient-to-br from-[#4A5568] to-[#2D3748]",
  "bg-gradient-to-br from-secondary-200 to-secondary-500",
  "bg-gradient-to-br from-[#6EC4D8] to-[#3A9B8A]",
  "bg-gradient-to-br from-[#E8539B] to-[#9B2C6E]",
  "bg-gradient-to-br from-primary-300 to-primary-700",
  "bg-gradient-to-br from-tertiary-400 to-tertiary-800",
  "bg-gradient-to-br from-[#D4A574] to-[#A67C52]",
] as const;

export const BUSINESS_CARD_CONTACTS = [
  {
    id: "wa",
    label: "WhatsApp",
    value: "+234 803 221 4478",
  },
  {
    id: "ig",
    label: "Instagram",
    value: "@amara.skins",
  },
  {
    id: "web",
    label: "Website",
    value: "amaraskins.com",
  },
  {
    id: "email",
    label: "Email",
    value: "amara.skins@gmail.com",
  },
] as const;

export const CROSSED_PATHS = [
  {
    id: "wb",
    name: "Wealth Building",
    meta: "Both members since Jan",
    href: "/spaces/wealth-building",
  },
  {
    id: "summit",
    name: "Women in Tech Summit",
    meta: "Both attended • Jul 24",
    href: "/spaces/career-development",
  },
] as const;

export function getPostsForProfile(profile: ProfileRecord): FeedPost[] {
  const handle = profile.handle.replace("@", "").toLowerCase();
  const fromFeed = FEED_POSTS.filter(
    (p) =>
      !p.anonymous &&
      p.author.handle.replace("@", "").toLowerCase() === handle
  );
  if (fromFeed.length > 0) return fromFeed;
  if (profile.id === "amara") return AMARA_DEMO_POSTS;
  return AMY_DEMO_POSTS;
}

const AMARA_DEMO_POSTS: FeedPost[] = [
  {
    id: "ap1",
    author: {
      id: "1",
      name: "Amara Johnson",
      handle: "@amara.j",
      role: "Tech Lead",
      location: "Lagos",
      initials: "A",
      color: "#C4A484",
    },
    timeAgo: "33m",
    body: "This is your reminder that the incredible power of perseverance will guide you through hard seasons.",
    tags: ["#Finance"],
    likes: 112,
    replies: 26,
    reposts: 8,
    saves: 6,
    verified: true,
  },
  {
    id: "ap2",
    author: {
      id: "1",
      name: "Amara Johnson",
      handle: "@amara.j",
      role: "Tech Lead",
      location: "Lagos",
      initials: "A",
      color: "#C4A484",
    },
    timeAgo: "2h",
    body: "Community leadership is a skill. Show up, listen, and build trust before you ask for anything.",
    tags: ["#Community"],
    likes: 48,
    replies: 11,
    reposts: 3,
    saves: 9,
    verified: true,
  },
];

const AMY_DEMO_POSTS: FeedPost[] = [
  {
    id: "mp1",
    author: CURRENT_USER,
    timeAgo: "1d",
    body: "Wrapped the new modal flows. Feedback welcome from my design sisters.",
    tags: ["#Design"],
    likes: 34,
    replies: 7,
    reposts: 2,
    saves: 4,
  },
];

export type ProfileRepost = {
  id: string;
  repostedAgo: string;
  post: FeedPost;
};

export const AMARA_REPOSTS: ProfileRepost[] = [
  {
    id: "rp1",
    repostedAgo: "33m",
    post: {
      id: "rp-p1",
      author: {
        id: "x",
        name: "Aisha Aminu",
        handle: "@aisham",
        role: "Product Designer",
        location: "Lagos",
        initials: "A",
        color: "#817CE6",
      },
      timeAgo: "33m",
      body: "The incredible power of perseverance will always win.",
      tags: ["#Finance"],
      likes: 112,
      replies: 26,
      reposts: 14,
      saves: 5,
      verified: true,
    },
  },
];

export type ProfileThreadReply = {
  id: string;
  name: string;
  handle: string;
  initials: string;
  color: string;
  body: string;
  timeAgo: string;
  likes: number;
  myReaction?: "LIKE" | "PRAY" | "CELEBRATE" | "SUPPORT" | null;
  repliesCount?: number;
};

export type ProfileReplyThread = {
  id: string;
  parent: FeedPost;
  repliesSummary: string;
  replies: ProfileThreadReply[];
};

export const AMARA_REPLY_THREADS: ProfileReplyThread[] = [
  {
    id: "thread-1",
    parent: {
      id: "ap-replies-1",
      author: AMARA_DEMO_POSTS[0]!.author,
      timeAgo: "33m",
      body: "Let's talk about the incredible power of perseverance and how it can change your life. 🚀",
      tags: ["#Finance"],
      likes: 112,
      replies: 26,
      reposts: 8,
      saves: 6,
      verified: true,
    },
    repliesSummary: "Kemi, Chidera and 12 others replied",
    replies: [
      {
        id: "tr-1",
        name: "Kemi Adeyemi",
        handle: "@kemi.dey",
        initials: "K",
        color: "#D4A574",
        body: "Saving this for my quarterly review. The perseverance part hit different today.",
        timeAgo: "28m",
        likes: 4,
      },
      {
        id: "tr-2",
        name: "Ebube Nwankwo",
        handle: "@ebube",
        initials: "E",
        color: "#817CE6",
        body: "Needed this thread. Showing up consistently is the whole game.",
        timeAgo: "22m",
        likes: 2,
      },
    ],
  },
];