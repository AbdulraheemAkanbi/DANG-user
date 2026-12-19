export const NOTIFICATION_TABS = ["all", "mentions", "updates"] as const;

export type NotificationTabId = (typeof NOTIFICATION_TABS)[number];

export type NotificationSection = "today" | "yesterday";

export type NotificationKind =
  | "reply"
  | "repost"
  | "follow"
  | "mention"
  | "live"
  | "moderation"
  | "streak"
  | "promo";

export type NotificationActor = {
  id: string;
  name: string;
  handle: string;
  initials: string;
  color: string;
};

export type NotificationItem = {
  id: string;
  kind: NotificationKind;
  section: NotificationSection;
  timeAgo: string;
  tabs: NotificationTabId[];
  unread?: boolean;
  actor?: NotificationActor;
  headline?: string;
  preview?: string;
  showFollowBack?: boolean;
  promoTitle?: string;
  promoImageClass?: string;
  promoImageUrl?: string;
  /** Raw API type for tab filtering */
  apiType?: string;
};

const JIMA: NotificationActor = {
  id: "jima",
  name: "Jima Emmanuel",
  handle: "@jima.e",
  initials: "J",
  color: "#C4A484",
};

/** Order matches Figma feed (grouped by section at render time). */
export const NOTIFICATIONS_LIST: NotificationItem[] = [
  // —— TODAY (All) ——
  {
    id: "n-reply-jima",
    kind: "reply",
    section: "today",
    timeAgo: "2m",
    tabs: ["all"],
    unread: true,
    actor: JIMA,
    headline: "Jima Emmanuel Replied to your post",
    preview:
      "…especially what @Amy shared last week about vulnerability.",
  },
  {
    id: "n-mention-jima",
    kind: "mention",
    section: "today",
    timeAgo: "2m",
    tabs: ["all", "mentions"],
    unread: true,
    actor: JIMA,
    headline: "Jima Emmanuel mentioned you in a post",
    preview:
      "…especially what @Amy shared last week about vulnerability.",
  },
  {
    id: "n-repost-ayo",
    kind: "repost",
    section: "today",
    timeAgo: "15m",
    tabs: ["all"],
    actor: {
      id: "ayo",
      name: "Ayomide Oladele",
      handle: "@ayo.o",
      initials: "A",
      color: "#817CE6",
    },
    headline: "Ayomide Oladele Reposted your post",
    preview: "Grateful for this community. Sending this to my team today.",
  },
  {
    id: "n-follow-nkechi",
    kind: "follow",
    section: "today",
    timeAgo: "1h",
    tabs: ["all"],
    actor: {
      id: "nkechi",
      name: "Nkechi Okonkwo",
      handle: "@Nkech_!",
      initials: "N",
      color: "#EB7B5E",
    },
    headline: "Nkechi Okonkwo started following you",
    showFollowBack: true,
  },
  {
    id: "n-live-faith",
    kind: "live",
    section: "today",
    timeAgo: "2m",
    tabs: ["all", "updates"],
    headline: "Faith at Work live session starts in 15 minutes",
    preview: "Join the room early to save your seat.",
  },
  // —— TODAY (Mentions tab extras) ——
  {
    id: "n-mention-chidera",
    kind: "mention",
    section: "today",
    timeAgo: "3h",
    tabs: ["mentions"],
    actor: {
      id: "chidera",
      name: "Chidera Nwosu",
      handle: "@chidera.n",
      initials: "C",
      color: "#E0613C",
    },
    headline: "Chidera Nwosu mentioned you in a reply",
    preview: "@Amy can you share the checklist you used for ESG screening?",
  },
  {
    id: "n-mention-kemi",
    kind: "mention",
    section: "today",
    timeAgo: "5h",
    tabs: ["mentions"],
    actor: {
      id: "kemi",
      name: "Kemi Adeyemi",
      handle: "@kemi.a",
      initials: "K",
      color: "#EB7B5E",
    },
    headline: "Kemi Adeyemi mentioned you in Money in the Room",
    preview: "Looping in @Amy because she paved the way on this pivot.",
  },
  // —— YESTERDAY (All + Updates) ——
  {
    id: "n-mod-scammy",
    kind: "moderation",
    section: "yesterday",
    timeAgo: "4h",
    tabs: ["all", "updates"],
    headline: 'The word "scammy" was removed from your post',
    preview:
      "It broke our guideline on respectful disagreement. You can edit and resubmit.",
  },
  {
    id: "n-streak-12",
    kind: "streak",
    section: "yesterday",
    timeAgo: "1d",
    tabs: ["all", "updates"],
    headline: "You're on a 12 day streak",
    preview: "Open Dang Hub tomorrow to keep it alive.",
  },
  {
    id: "n-promo-serum",
    kind: "promo",
    section: "yesterday",
    timeAgo: "1d",
    tabs: ["all", "updates"],
    promoTitle: "New drop: DANG Signature Serum",
    promoImageClass:
      "bg-gradient-to-br from-[#F5E6D3] via-[#D4A574] to-[#6B4423]",
  },
  // —— YESTERDAY (All only) ——
  {
    id: "n-reply-fatima",
    kind: "reply",
    section: "yesterday",
    timeAgo: "1d",
    tabs: ["all"],
    actor: {
      id: "fatima",
      name: "Fatima O.",
      handle: "@fatima.o",
      initials: "F",
      color: "#817CE6",
    },
    headline: "Fatima O. Replied to your post",
    preview: "This thread is gold. Saving for my investment circle.",
  },
  {
    id: "n-follow-amara",
    kind: "follow",
    section: "yesterday",
    timeAgo: "1d",
    tabs: ["all"],
    actor: {
      id: "amara",
      name: "Amara Johnson",
      handle: "@amara.j",
      initials: "A",
      color: "#C4A484",
    },
    headline: "Amara Johnson started following you",
    showFollowBack: true,
  },
];

export function filterNotificationsByTab(
  tab: NotificationTabId
): NotificationItem[] {
  if (tab === "all") {
    return NOTIFICATIONS_LIST.filter((n) => n.tabs.includes("all"));
  }
  return NOTIFICATIONS_LIST.filter((n) => n.tabs.includes(tab));
}

export function groupNotificationsBySection(
  items: NotificationItem[]
): { section: NotificationSection; items: NotificationItem[] }[] {
  const order: NotificationSection[] = ["today", "yesterday"];
  return order
    .map((section) => ({
      section,
      items: items.filter((n) => n.section === section),
    }))
    .filter((g) => g.items.length > 0);
}