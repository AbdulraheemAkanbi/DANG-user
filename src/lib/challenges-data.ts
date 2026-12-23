export const CHALLENGES_TABS = ["challenges", "leaderboard", "badges"] as const;
export type ChallengesTabId = (typeof CHALLENGES_TABS)[number];

export const LEADERBOARD_RANGES = ["month", "all", "week"] as const;
export type LeaderboardRange = (typeof LEADERBOARD_RANGES)[number];

export type ChallengesDemo =
  | "default"
  | "welcome"
  | "complete"
  | "streak-lost"
  | "rank-first";

export type ChallengeTask = {
  id: string;
  title: string;
  icon: string;
  iconBg: string;
  points: number;
  progress: number;
  statusLabel: string;
  done: boolean;
};

export type LeaderboardEntry = {
  id: string;
  rank: number;
  name: string;
  initials: string;
  color: string;
  points: number;
  pointsLabel: string;
  ordinal?: string;
  isYou?: boolean;
  avatarUrl?: string;
};

export type BadgeMonth = {
  id: string;
  month: string;
  title: string;
  emoji: string;
  bg: string;
  state: "earned" | "active" | "locked";
  progress?: { current: number; total: number };
  opensLabel?: string;
  earnedDetail?: {
    finished: string;
    pointsFromMonth: string;
    place: string;
    earnedOn: string;
  };
};

export type UserChallengesStats = {
  streak: number;
  streakBest?: number;
  greetingDate: string;
  /** e.g. "Hello Amy 👋" when built from session */
  greetingExtra?: string;
  /** Current reward month label from API (e.g. December) */
  monthLabel?: string;
  badgeTitle?: string;
  badgeEmoji?: string;
  /** Points needed to pass next place (from leaderboard `me.nextPlace`) */
  monthPointsToPass?: number;
  allTimePoints: number;
  monthPoints: number;
  monthRank: number;
  monthTotal: number;
  allTimeRank: number;
  allTimeTotal: number;
  pointsCardLine: string;
  pointsCardSub: string;
  julyBadgeCurrent: number;
  julyBadgeTotal: number;
  julyDaysLeft: number;
  showWelcome: boolean;
  showStreakLost: boolean;
  /** From streak/journey `endedMessage` when the streak was lost */
  streakEndedMessage: string | null;
  showAllDoneBanner: boolean;
  tasks: ChallengeTask[];
};

const DEFAULT_TASKS: ChallengeTask[] = [
  {
    id: "t1",
    title: "Check in & read today's prayer",
    icon: "🙏",
    iconBg: "bg-emerald-50",
    points: 15,
    progress: 100,
    statusLabel: "Done",
    done: true,
  },
  {
    id: "t2",
    title: "Reply to 3 posts",
    icon: "💬",
    iconBg: "bg-primary-50",
    points: 20,
    progress: 33,
    statusLabel: "1 of 3",
    done: false,
  },
  {
    id: "t3",
    title: "Join a live room",
    icon: "🎙️",
    iconBg: "bg-orange-50",
    points: 30,
    progress: 0,
    statusLabel: "Not started",
    done: false,
  },
];

export function parseChallengesTab(value: string | null): ChallengesTabId {
  if (value === "leaderboard" || value === "badges") return value;
  return "challenges";
}

export function parseLeaderboardRange(value: string | null): LeaderboardRange {
  if (value === "all" || value === "week") return value;
  return "month";
}

export function parseChallengesDemo(value: string | null): ChallengesDemo {
  if (
    value === "welcome" ||
    value === "complete" ||
    value === "streak-lost" ||
    value === "rank-first"
  ) {
    return value;
  }
  return "default";
}

export function getUserStats(demo: ChallengesDemo): UserChallengesStats {
  if (demo === "welcome") {
    return {
      streak: 1,
      greetingDate: "your first day",
      allTimePoints: 0,
      monthPoints: 0,
      monthRank: 0,
      monthTotal: 236,
      allTimeRank: 0,
      allTimeTotal: 236,
      pointsCardLine: "Unranked",
      pointsCardSub: "finish one challenge to join the board",
      julyBadgeCurrent: 0,
      julyBadgeTotal: 20,
      julyDaysLeft: 13,
      showWelcome: true,
      showStreakLost: false,
      streakEndedMessage: null,
      showAllDoneBanner: false,
      tasks: DEFAULT_TASKS.map((t) => ({
        ...t,
        progress: 0,
        statusLabel: "Not started",
        done: false,
      })),
    };
  }

  if (demo === "complete") {
    return {
      streak: 7,
      greetingDate: "Monday, July 18",
      allTimePoints: 1320,
      monthPoints: 84,
      monthRank: 20,
      monthTotal: 236,
      allTimeRank: 38,
      allTimeTotal: 236,
      pointsCardLine: "20th in July",
      pointsCardSub: "5 points to 19th",
      julyBadgeCurrent: 13,
      julyBadgeTotal: 20,
      julyDaysLeft: 13,
      showWelcome: false,
      showStreakLost: false,
      streakEndedMessage: null,
      showAllDoneBanner: true,
      tasks: DEFAULT_TASKS.map((t) => ({
        ...t,
        progress: 100,
        statusLabel: "Done",
        done: true,
      })),
    };
  }

  if (demo === "streak-lost") {
    return {
      streak: 0,
      streakBest: 14,
      greetingDate: "Monday, July 18",
      allTimePoints: 1320,
      monthPoints: 84,
      monthRank: 20,
      monthTotal: 236,
      allTimeRank: 38,
      allTimeTotal: 236,
      pointsCardLine: "20th in July",
      pointsCardSub: "5 points to 19th",
      julyBadgeCurrent: 13,
      julyBadgeTotal: 20,
      julyDaysLeft: 13,
      showWelcome: false,
      showStreakLost: true,
      streakEndedMessage:
        "Your 12 day streak ended. You did not check in on Sunday. Check in today and you start again at one.",
      showAllDoneBanner: false,
      tasks: DEFAULT_TASKS.map((t) => ({
        ...t,
        progress: 0,
        statusLabel: "Not started",
        done: false,
      })),
    };
  }

  if (demo === "rank-first") {
    return {
      streak: 7,
      greetingDate: "Monday, July 18",
      allTimePoints: 2760,
      monthPoints: 312,
      monthRank: 1,
      monthTotal: 236,
      allTimeRank: 1,
      allTimeTotal: 236,
      pointsCardLine: "1st in July",
      pointsCardSub: "42 points ahead of 2nd",
      julyBadgeCurrent: 13,
      julyBadgeTotal: 20,
      julyDaysLeft: 13,
      showWelcome: false,
      showStreakLost: false,
      streakEndedMessage: null,
      showAllDoneBanner: false,
      tasks: DEFAULT_TASKS,
    };
  }

  return {
    streak: 7,
    greetingDate: "Monday, July 18",
    allTimePoints: 1320,
    monthPoints: 84,
    monthRank: 20,
    monthTotal: 236,
    allTimeRank: 38,
    allTimeTotal: 236,
    pointsCardLine: "20th in July",
    pointsCardSub: "5 points to 19th",
    julyBadgeCurrent: 13,
    julyBadgeTotal: 20,
    julyDaysLeft: 13,
    showWelcome: false,
    showStreakLost: false,
    streakEndedMessage: null,
    showAllDoneBanner: false,
    tasks: DEFAULT_TASKS,
  };
}

export const PODIUM_ALL_TIME: LeaderboardEntry[] = [
  {
    id: "p1",
    rank: 1,
    name: "Amara",
    initials: "A",
    color: "#E8B4B8",
    points: 89,
    pointsLabel: "89 pts",
  },
  {
    id: "p2",
    rank: 2,
    name: "Aisha",
    initials: "A",
    color: "#A8C5E8",
    points: 88,
    pointsLabel: "88 pts",
  },
  {
    id: "p3",
    rank: 3,
    name: "Freedaus",
    initials: "F",
    color: "#C5E8A8",
    points: 87,
    pointsLabel: "87 pts",
  },
];

export const TOP_TEN_ALL_TIME: LeaderboardEntry[] = [
  {
    id: "1",
    rank: 1,
    name: "Amara Johnson",
    initials: "A",
    color: "#E8B4B8",
    points: 8302,
    pointsLabel: "8302 Dang points",
    ordinal: "1",
  },
  {
    id: "2",
    rank: 2,
    name: "Aisha Aminu",
    initials: "A",
    color: "#A8C5E8",
    points: 8190,
    pointsLabel: "8190 Dang points",
    ordinal: "2",
  },
  {
    id: "3",
    rank: 3,
    name: "Freedaus Williams",
    initials: "F",
    color: "#C5E8A8",
    points: 8011,
    pointsLabel: "8011 Dang points",
    ordinal: "3",
  },
  ...[4, 5, 6, 7, 8, 9, 10].map((n) => ({
    id: String(n),
    rank: n,
    name: `Member ${n}`,
    initials: "M",
    color: "#817CE6",
    points: 8000 - n * 120,
    pointsLabel: `${8000 - n * 120} Dang points`,
    ordinal: `${n}th`,
  })),
];

export const TOP_MONTH_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: "m1",
    rank: 1,
    name: "Amara Johnson",
    initials: "A",
    color: "#E8B4B8",
    points: 189,
    pointsLabel: "189 points in July",
  },
  {
    id: "m2",
    rank: 2,
    name: "Aisha Aminu",
    initials: "A",
    color: "#A8C5E8",
    points: 188,
    pointsLabel: "188 points in July",
  },
  {
    id: "m3",
    rank: 3,
    name: "Freedaus Williams",
    initials: "F",
    color: "#C5E8A8",
    points: 187,
    pointsLabel: "187 points in July",
  },
];

export function getYourLeaderboardRow(
  stats: UserChallengesStats,
  range: LeaderboardRange
): LeaderboardEntry {
  const rank = range === "all" ? stats.allTimeRank : stats.monthRank;
  const points = range === "all" ? stats.allTimePoints : stats.monthPoints;
  const label =
    range === "all"
      ? `${points.toLocaleString()} Dang points`
      : `${points} Dang points`;
  return {
    id: "you",
    rank,
    name: "You",
    initials: "Y",
    color: "#6660E0",
    points,
    pointsLabel: label,
    ordinal: rank ? `${rank}th` : undefined,
    isYou: true,
  };
}

export const MONTH_LEADERBOARD_REST: LeaderboardEntry[] = [
  {
    id: "m4",
    rank: 4,
    name: "Kemi Adebayo",
    initials: "K",
    color: "#E8D4B4",
    points: 176,
    pointsLabel: "176 Dang points",
    ordinal: "4th",
  },
  {
    id: "m5",
    rank: 5,
    name: "Chidera N.",
    initials: "C",
    color: "#B4E8D4",
    points: 165,
    pointsLabel: "165 Dang points",
    ordinal: "5th",
  },
  {
    id: "m6",
    rank: 6,
    name: "Zara O.",
    initials: "Z",
    color: "#D4B4E8",
    points: 154,
    pointsLabel: "154 Dang points",
    ordinal: "6th",
  },
  {
    id: "m7",
    rank: 7,
    name: "Ngozi M.",
    initials: "N",
    color: "#E8B4D4",
    points: 142,
    pointsLabel: "142 Dang points",
    ordinal: "7th",
  },
  {
    id: "m8",
    rank: 8,
    name: "Tolu A.",
    initials: "T",
    color: "#B4D4E8",
    points: 131,
    pointsLabel: "131 Dang points",
    ordinal: "8th",
  },
];

export const BADGE_MONTHS: BadgeMonth[] = [
  {
    id: "mar",
    month: "March",
    title: "The Seed",
    emoji: "🌱",
    bg: "bg-emerald-50",
    state: "earned",
    earnedDetail: {
      finished: "21 of 20",
      pointsFromMonth: "980",
      place: "5th of 210",
      earnedOn: "28 March",
    },
  },
  {
    id: "apr",
    month: "April",
    title: "The Rise",
    emoji: "💼",
    bg: "bg-orange-50",
    state: "earned",
  },
  {
    id: "may",
    month: "May",
    title: "The Fire Badge",
    emoji: "❤️",
    bg: "bg-rose-50",
    state: "earned",
    earnedDetail: {
      finished: "22 of 20",
      pointsFromMonth: "1,180",
      place: "3rd of 198",
      earnedOn: "28 May",
    },
  },
  {
    id: "jun",
    month: "June",
    title: "The Sun",
    emoji: "👨‍👩‍👧",
    bg: "bg-amber-50",
    state: "earned",
  },
  {
    id: "jul",
    month: "July",
    title: "The Bloom Badge",
    emoji: "🌻",
    bg: "bg-yellow-50",
    state: "active",
    progress: { current: 13, total: 20 },
  },
  {
    id: "aug",
    month: "August",
    title: "Not named yet",
    emoji: "🔒",
    bg: "bg-neutral-surface",
    state: "locked",
    opensLabel: "Opens 1 August",
  },
  {
    id: "sep",
    month: "September",
    title: "Not named yet",
    emoji: "🔒",
    bg: "bg-neutral-surface",
    state: "locked",
    opensLabel: "Opens 1 September",
  },
  {
    id: "oct",
    month: "October",
    title: "Not named yet",
    emoji: "🔒",
    bg: "bg-neutral-surface",
    state: "locked",
    opensLabel: "Opens 1 October",
  },
  {
    id: "nov",
    month: "November",
    title: "Not named yet",
    emoji: "🔒",
    bg: "bg-neutral-surface",
    state: "locked",
    opensLabel: "Opens 1 November",
  },
];

export const POINTS_EARN_ROWS = [
  { icon: "✅", bg: "bg-emerald-50", title: "Daily check-in", cap: "Once a day", points: 5 },
  { icon: "🙏", bg: "bg-primary-50", title: "Read the daily prayer", cap: "Once a day", points: 10 },
  { icon: "💬", bg: "bg-sky-50", title: "Reply to a post", cap: "Up to 5 a day", points: 5 },
  { icon: "✍️", bg: "bg-violet-50", title: "Create a post", cap: "Up to 3 a day", points: 15 },
  { icon: "🎙️", bg: "bg-orange-50", title: "Join a live room", cap: "Once a day", points: 30 },
  { icon: "🎁", bg: "bg-amber-50", title: "Finish all 3 challenges", cap: "Once a day", points: 50 },
  { icon: "🔥", bg: "bg-rose-50", title: "Keep your streak", cap: "No cap", points: 2 },
] as const;

export function leaderboardRangeLabels(monthLabel?: string): Record<
  LeaderboardRange,
  { title: string; hint: string }
> {
  const month = monthLabel ?? "this month";
  return {
    month: { title: "This month", hint: `Rankings for ${month}` },
    all: { title: "All time", hint: "Since you joined" },
    week: { title: "This week", hint: "Monday to Sunday" },
  };
}

/** @deprecated use leaderboardRangeLabels() for live month name */
export const RANGE_LABELS: Record<
  LeaderboardRange,
  { title: string; hint: string }
> = leaderboardRangeLabels();

export const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"] as const;