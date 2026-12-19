import type { FeedPost } from "@/lib/dummy-data";
import { FEED_POSTS, SISTERS } from "@/lib/dummy-data";

export const HISTORY_TABS = ["bookmarks", "videos", "likes"] as const;
export type HistoryTabId = (typeof HISTORY_TABS)[number];

export type HistorySortOrder = "newest" | "oldest";
export type HistoryShowFilter =
  | "everything"
  | "posts"
  | "spaces"
  | "media";

export const HISTORY_COUNTS = {
  bookmarks: 48,
  videos: 23,
  likes: 312,
} as const;

export type HistoryFeedItem = {
  id: string;
  post: FeedPost;
  historyLabel: string;
  savedAt?: string;
  likedAt?: string;
  watchedAt?: string;
  fromSpace?: string;
  hasVideo?: boolean;
  videoDuration?: string;
};

const extraAuthors = [
  {
    id: "brian",
    name: "Brian Lee",
    handle: "@brianlee",
    role: "Investor",
    location: "VI",
    initials: "B",
    color: "#8B7355",
  },
  {
    id: "sofia",
    name: "Sofia Garcia",
    handle: "@sofiag",
    role: "Founder",
    location: "Abuja",
    initials: "S",
    color: "#6E8B73",
  },
  {
    id: "maya",
    name: "Maya Patel",
    handle: "@mayap",
    role: "Consultant",
    location: "Lekki",
    initials: "M",
    color: "#817CE6",
  },
] as const;

export const HISTORY_BOOKMARKS: HistoryFeedItem[] = [
  {
    id: "hb1",
    post: {
      ...FEED_POSTS[0],
      id: "hb-p1",
      author: extraAuthors[0],
      timeAgo: "1h",
      body: "Sustainable investing is not just about returns. It is about building wealth that does not cost the next generation.",
      tags: ["#Invest"],
      hasMedia: false,
    },
    historyLabel: "Saved 1h ago",
    savedAt: "1h",
    fromSpace: "Wealth Building",
  },
  {
    id: "hb2",
    post: {
      id: "hb-p2",
      author: extraAuthors[1],
      timeAgo: "2h",
      space: "Entrepreneurship",
      body: "Closed my first enterprise deal after 8 months of quiet work. The slow season is not wasted season.",
      tags: ["#Sustainability"],
      hasMedia: true,
      likes: 214,
      replies: 32,
      reposts: 18,
      saves: 41,
      verified: true,
    },
    historyLabel: "Saved Tuesday",
    fromSpace: "Entrepreneurship",
  },
  {
    id: "hb3",
    post: {
      id: "hb-p3",
      author: SISTERS[1],
      timeAgo: "1h 15m",
      body: "Anyone else feeling weird about raising rates this year? I know my value, but the nervousness is still loud.",
      tags: ["#Crypto"],
      likes: 67,
      replies: 28,
      reposts: 4,
      saves: 19,
    },
    historyLabel: "Saved 12 July",
    fromSpace: "Wealth Building",
  },
];

export const HISTORY_VIDEOS: HistoryFeedItem[] = [
  {
    id: "hv1",
    post: {
      id: "hv-p1",
      author: extraAuthors[0],
      timeAgo: "1h",
      body: "Quick breakdown of how I price retainers without undercharging — full replay from last week’s room.",
      tags: ["#Invest"],
      likes: 142,
      replies: 18,
      reposts: 9,
      saves: 31,
    },
    historyLabel: "Watched 1h ago",
    hasVideo: true,
    videoDuration: "4:12",
  },
  {
    id: "hv2",
    post: {
      id: "hv-p2",
      author: extraAuthors[2],
      timeAgo: "3h",
      space: "Island Wellness",
      body: "Morning mobility flow for desk days. Save this if you sit through back-to-back calls.",
      tags: ["#Wellness"],
      likes: 89,
      replies: 11,
      reposts: 5,
      saves: 44,
    },
    historyLabel: "Watched yesterday",
    hasVideo: true,
    videoDuration: "8:02",
  },
  {
    id: "hv3",
    post: {
      id: "hv-p3",
      author: SISTERS[0],
      timeAgo: "2d",
      body: "Panel replay: negotiating equity when you are the only woman in the room.",
      tags: ["#Business"],
      likes: 301,
      replies: 45,
      reposts: 22,
      saves: 88,
      verified: true,
    },
    historyLabel: "Watched Tuesday",
    hasVideo: true,
    videoDuration: "12:40",
  },
];

export const HISTORY_LIKES: HistoryFeedItem[] = [
  {
    id: "hl1",
    post: {
      ...FEED_POSTS[0],
      id: "hl-p1",
      author: extraAuthors[0],
      timeAgo: "1h",
      tags: ["#Invest", "#RenewableEnergy"],
    },
    historyLabel: "Liked 1h ago",
    likedAt: "1h",
  },
  {
    id: "hl2",
    post: {
      id: "hl-p2",
      author: SISTERS[1],
      timeAgo: "4h",
      body: "Reminder: your network is not your net worth, but it sure opens doors.",
      tags: ["#Wellness"],
      likes: 98,
      replies: 14,
      reposts: 6,
      saves: 12,
    },
    historyLabel: "Liked yesterday",
  },
  {
    id: "hl3",
    post: {
      id: "hl-p3",
      author: extraAuthors[1],
      timeAgo: "2d",
      body: "Three questions I ask before every investment committee meeting.",
      tags: ["#Invest"],
      hasMedia: true,
      likes: 156,
      replies: 21,
      reposts: 8,
      saves: 34,
    },
    historyLabel: "Liked 3d ago",
  },
];

export const HISTORY_SAVED_FROM = [
  {
    id: "wb",
    name: "Wealth Building",
    count: 19,
    tone: "bg-gradient-to-br from-[#8B7355] via-[#A68B6E] to-[#C4A882]",
  },
  {
    id: "ent",
    name: "Entrepreneurship",
    count: 12,
    tone: "bg-gradient-to-br from-[#E8A87C] via-[#D4896A] to-[#C47050]",
  },
  {
    id: "well",
    name: "Wellness & Rest",
    count: 8,
    tone: "bg-gradient-to-br from-[#6E8B73] via-[#8AA890] to-[#A8C4AD]",
  },
] as const;

export const HISTORY_CARRY_ON = [
  {
    id: "co1",
    title: "Pricing your work",
    remaining: "8 min left",
    duration: "4:12",
  },
  {
    id: "co2",
    title: "Morning stretches",
    remaining: "1 min left",
    duration: "8:02",
  },
] as const;

export const HISTORY_LIKE_TOPICS = [
  { tag: "#Invest", count: 89, pct: 92 },
  { tag: "#Wellness", count: 54, pct: 68 },
  { tag: "#Business", count: 41, pct: 52 },
  { tag: "#RemoteWork", count: 28, pct: 38 },
] as const;

export const HISTORY_TRY_SPACES = [
  {
    id: "wb",
    name: "Wealth Building",
    meta: "5.2k members • Finance",
    initials: "W",
    color: "#8B7355",
  },
  {
    id: "ent",
    name: "Entrepreneurship",
    meta: "3.9k members • Business",
    initials: "E",
    color: "#E8A87C",
  },
] as const;

export const HISTORY_RECENT_SEARCHES = [
  "remote work",
  "pricing",
  "ESG",
  "wellness",
] as const;

export const TAB_SUBTITLES: Record<
  HistoryTabId,
  { filled: string; empty: string }
> = {
  bookmarks: {
    filled: `${HISTORY_COUNTS.bookmarks} posts you have saved`,
    empty: "Nothing saved yet",
  },
  videos: {
    filled: `${HISTORY_COUNTS.videos} videos you have watched`,
    empty: "Nothing watched yet",
  },
  likes: {
    filled: `${HISTORY_COUNTS.likes} posts you have liked`,
    empty: "Nothing liked yet",
  },
};

export const EMPTY_STATE_COPY: Record<
  HistoryTabId,
  { title: string; body: string; primary: string; secondary: string }
> = {
  bookmarks: {
    title: "Nothing saved yet",
    body: "Tap the bookmark on any post and it lands here. Bookmarks are private, so the author is never told.",
    primary: "Go to your feed",
    secondary: "Browse Spaces",
  },
  videos: {
    title: "No videos watched yet",
    body: "Videos you watch in Spaces and live room replays collect here, with where you got to in each one.",
    primary: "Browse replays",
    secondary: "Browse Spaces",
  },
  likes: {
    title: "Nothing liked yet",
    body: "Tap the heart on a post and it lands here. Nobody is told you did, and the author only sees the count.",
    primary: "Go to your feed",
    secondary: "Browse Spaces",
  },
};

export function itemsForTab(tab: HistoryTabId): HistoryFeedItem[] {
  if (tab === "bookmarks") return HISTORY_BOOKMARKS;
  if (tab === "videos") return HISTORY_VIDEOS;
  return HISTORY_LIKES;
}

export function filterHistoryItems(
  items: HistoryFeedItem[],
  order: HistorySortOrder,
  show: HistoryShowFilter
): HistoryFeedItem[] {
  let list = [...items];
  if (show === "media") {
    list = list.filter((i) => i.post.hasMedia || i.hasVideo);
  } else if (show === "spaces") {
    list = list.filter((i) => i.post.space || i.fromSpace);
  } else if (show === "posts") {
    list = list.filter((i) => !i.post.space);
  }
  if (order === "oldest") list.reverse();
  return list;
}

export function parseHistoryTab(value: string | null): HistoryTabId {
  if (value === "videos" || value === "likes") return value;
  return "bookmarks";
}