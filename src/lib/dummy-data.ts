export type Sister = {
  id: string;
  name: string;
  handle: string;
  role: string;
  location: string;
  initials: string;
  color: string;
  avatarSrc?: string;
};

export type PostLiveMemberPreview = {
  id: string;
  name: string;
  initials: string;
  color: string;
  avatarUrl?: string;
};

export type PostLive = {
  eventId: string;
  title: string;
  hostName: string;
  isLive: boolean;
  canJoin: boolean;
  joinedCount: number;
  joinedMembers: PostLiveMemberPreview[];
};

export type FeedPost = {
  id: string;
  author: Sister;
  timeAgo: string;
  space?: string;
  spaceId?: string;
  body: string;
  tags: string[];
  hasMedia?: boolean;
  mediaUrl?: string;
  mediaUrls?: string[];
  isModerator?: boolean;
  likes: number;
  replies: number;
  reposts: number;
  saves: number;
  views?: number;
  verified?: boolean;
  anonymous?: boolean;
  /** Space / team voice — no `GET /users/:id` author */
  postedAsTeam?: boolean;
  live?: PostLive;
  isSaved?: boolean;
  myReaction?: "LIKE" | "PRAY" | "CELEBRATE" | "SUPPORT" | null;
  contentType?: string;
  /** Hub / editorial posts */
  title?: string;
  isPinned?: boolean;
  isNew?: boolean;
  durationSeconds?: number;
  readMinutes?: number;
  coverImageUrl?: string;
  showNewBadge?: boolean;
};

export type ProfileRepostItem = {
  repostId: string;
  repostedAgo: string;
  post: FeedPost;
};

export type Reply = {
  id: string;
  author: Sister;
  body: string;
  timeAgo: string;
  likes: number;
  isAuthor?: boolean;
  isYou?: boolean;
  /** When set, reply nests under another reply (not the root post). */
  parentId?: string;
  mediaUrls?: string[];
  myReaction?: FeedPost["myReaction"];
  /** Direct child replies (from API); load via `GET /posts/{id}/thread`. */
  repliesCount?: number;
};

export type ReplyTreeNode = Reply & {
  children: ReplyTreeNode[];
};

export function buildReplyTree(
  replies: Reply[],
  rootPostId?: string,
): ReplyTreeNode[] {
  const nodes = new Map<string, ReplyTreeNode>();
  const roots: ReplyTreeNode[] = [];
  const rootId = rootPostId?.trim();

  for (const reply of replies) {
    nodes.set(reply.id, { ...reply, children: [] });
  }

  for (const reply of replies) {
    const node = nodes.get(reply.id)!;
    const parentId = reply.parentId?.trim();
    const isDirectToPost = Boolean(parentId && rootId && parentId === rootId);
    const parentReply = parentId && !isDirectToPost ? nodes.get(parentId) : undefined;

    if (parentReply) {
      parentReply.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

export function countRepliesDeep(replies: Reply[]): number {
  return replies.length;
}

export type IntentionOption = {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
};

export const CURRENT_USER: Sister = {
  id: "me",
  name: "Amy Johnson",
  handle: "@amy.j",
  role: "Product Designer",
  location: "Lagos",
  initials: "A",
  color: "#E0613C",
  avatarSrc: "/dang_slyd_1.png",
};

export const SISTERS: Sister[] = [
  {
    id: "1",
    name: "Amara Johnson",
    handle: "@amara.j",
    role: "Tech Lead",
    location: "Lekki",
    initials: "A",
    color: "#C4A484",
  },
  {
    id: "2",
    name: "Kemi Adeyemi",
    handle: "@kemi.a",
    role: "Founder",
    location: "Ikeja",
    initials: "K",
    color: "#EB7B5E",
  },
  {
    id: "3",
    name: "Temi A.",
    handle: "@temi.a",
    role: "Product Designer",
    location: "Lagos",
    initials: "T",
    color: "#3EAA88",
  },
  {
    id: "4",
    name: "Fatima O.",
    handle: "@fatima.o",
    role: "Engineer",
    location: "Abuja",
    initials: "F",
    color: "#817CE6",
  },
  {
    id: "5",
    name: "Chidera N.",
    handle: "@chidera.n",
    role: "Marketer",
    location: "Lagos",
    initials: "C",
    color: "#E0613C",
  },
];

export const FEED_POSTS: FeedPost[] = [
  {
    id: "p1",
    author: SISTERS[0],
    timeAgo: "2h",
    space: "Money in the Room",
    body: "Sustainable investing is not just about returns. It is about building wealth that does not cost the next generation. What are you putting your money into this quarter?",
    tags: ["#Invest"],
    hasMedia: true,
    likes: 98,
    replies: 14,
    reposts: 6,
    saves: 12,
    views: 1248,
    verified: true,
  },
  {
    id: "p2",
    author: SISTERS[1],
    timeAgo: "5h",
    space: "Career Circle",
    body: "Just closed my first enterprise deal after 8 months of quiet work. Sisters, the slow season is not wasted season.",
    tags: ["#Career"],
    hasMedia: true,
    likes: 214,
    replies: 32,
    reposts: 18,
    saves: 41,
    verified: true,
  },
  {
    id: "p3",
    author: {
      ...SISTERS[2],
      name: "Anonymous Sister",
      handle: "@anonymous",
      initials: "A",
    },
    timeAgo: "1d",
    space: "Money in the Room",
    body: "Anyone else feeling weird about raising their rates this year? I know my value, but the nervousness is still loud.",
    tags: ["#Crypto", "#Money"],
    likes: 67,
    replies: 28,
    reposts: 4,
    saves: 19,
    anonymous: true,
  },
];

export const POST_REPLIES: Reply[] = [
  {
    id: "r1",
    author: CURRENT_USER,
    body: "This is so timely. I just moved 20% of my portfolio into ESG funds last month.",
    timeAgo: "1h",
    likes: 12,
    isYou: true,
  },
  {
    id: "r3",
    author: SISTERS[1],
    body: "Please do share, Amara. I have been looking for a practical checklist.",
    timeAgo: "30m",
    likes: 8,
  },
  {
    id: "r2",
    parentId: "r3",
    author: SISTERS[0],
    body: "Love this conversation. Happy to share the framework I use for screening investments.",
    timeAgo: "45m",
    likes: 24,
    isAuthor: true,
  },
  {
    id: "r-anon",
    author: {
      ...SISTERS[2],
      name: "Anonymous Sister",
      handle: "@anonymous",
      initials: "?",
    },
    body: "Saving this thread for my book club. We need more convos like this.",
    timeAgo: "28m",
    likes: 6,
  },
  {
    id: "r-chi",
    author: SISTERS[4],
    body: "The ESG screen I use starts with governance. Happy to DM the doc.",
    timeAgo: "22m",
    likes: 11,
  },
  {
    id: "r-tob",
    parentId: "r-chi",
    author: {
      id: "tobenna",
      name: "Tobenna Okafor",
      handle: "@tobenna",
      role: "Analyst",
      location: "Lagos",
      initials: "T",
      color: "#5A9BD5",
    },
    body: "Chidera yes please — this would help our team so much.",
    timeAgo: "18m",
    likes: 3,
  },
  {
    id: "r4",
    author: SISTERS[3],
    body: "Bookmarking this thread. The long game is the only game.",
    timeAgo: "12m",
    likes: 5,
  },
];

export const TRENDING = [
  { id: "t1", text: "10 sisters joined Money in the Room", tag: "#Money" },
  { id: "t2", text: "New Space: Soft Life Systems", tag: "#Lifestyle" },
  { id: "t3", text: "Leadership Roundtable starts tomorrow", tag: "#Events" },
  { id: "t4", text: "Career pivots into product design", tag: "#Career" },
];

export const INTENTIONS: IntentionOption[] = [
  { id: "growth", title: "Growth", subtitle: "Level up", emoji: "🌱" },
  { id: "career", title: "Career", subtitle: "Opportunities", emoji: "💼" },
  { id: "me-time", title: "Me Time", subtitle: "Rest & recharge", emoji: "💗" },
  { id: "money", title: "Money", subtitle: "Build wealth", emoji: "💰" },
  { id: "wellness", title: "Wellness", subtitle: "Mind & body", emoji: "🧘" },
  {
    id: "connection",
    title: "Connection",
    subtitle: "Find your people",
    emoji: "👯",
  },
  {
    id: "inspiration",
    title: "Inspiration",
    subtitle: "Create & dream",
    emoji: "✨",
  },
];

export const SPACES = [
  { id: "s1", name: "Business", count: "24 active", tone: "from-primary-500 to-primary-700" },
  { id: "s2", name: "Career", count: "18 active", tone: "from-tertiary-400 to-tertiary-800" },
  { id: "s3", name: "Money", count: "31 active", tone: "from-secondary-400 to-secondary-700" },
  { id: "s4", name: "Relationships", count: "12 active", tone: "from-primary-400 to-primary-600" },
];

export const IFEDAYO_CONTENT = [
  {
    id: "c1",
    type: "VIDEO",
    badge: "NEW",
    title: "What I wish I knew before starting DANG Lifestyle",
    meta: "8 min watch",
    tone: "bg-secondary-500",
  },
  {
    id: "c2",
    type: "AUDIO",
    badge: null,
    title: "Building a brand when nobody is watching",
    meta: "22 min listen",
    tone: "bg-primary-500",
  },
  {
    id: "c3",
    type: "READ",
    badge: null,
    title: "The money conversation we keep avoiding",
    meta: "6 min read",
    tone: "bg-tertiary-600",
  },
];
