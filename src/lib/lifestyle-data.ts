export const FEATURED_DROP_SLUG = "the-radiance-set";

export type LifestyleProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAt: number;
  savePercent: number;
  description: string;
  subtitleMembers: string;
  subtitleClosed: string;
  imageUrl?: string | null;
  testedWeeks?: number;
};

export type ProductSetItem = {
  id: string;
  name: string;
  volume: string;
};

export type LifestyleReview = {
  id: string;
  author: string;
  initials: string;
  color: string;
  rating: number;
  quote: string;
};

export type PastDrop = {
  id: string;
  slug: string;
  name: string;
  statusLabel: string;
};

export type TesterHistoryItem = {
  id: string;
  slug: string;
  name: string;
  status: "due" | "sent" | "review";
  statusLabel: string;
  meta: string;
  writeHref?: string;
};

export const TESTER_INTERESTS = [
  "Skincare",
  "Fragrance",
  "Body care",
  "Hair",
] as const;

export type TesterInterest = (typeof TESTER_INTERESTS)[number];

export const SKIN_TYPES = [
  { id: "oily", label: "Oily", hint: "Shine through the day" },
  { id: "dry", label: "Dry", hint: "Tight, flaky patches" },
  { id: "combo", label: "Combination", hint: "Oily T-zone, dry cheeks" },
  { id: "normal", label: "Normal", hint: "Mostly balanced" },
  { id: "sensitive", label: "Sensitive", hint: "Reacts easily" },
  { id: "unsure", label: "Not sure", hint: "We will send something gentle" },
] as const;

export type SkinTypeId = (typeof SKIN_TYPES)[number]["id"];

export const FEATURED_PRODUCT: LifestyleProduct = {
  id: "p1",
  slug: FEATURED_DROP_SLUG,
  name: "The Radiance Set",
  price: 28000,
  compareAt: 35000,
  savePercent: 20,
  description:
    "A three-piece glow ritual — cleanse, treat, and seal. Built for dull days and tired nights.",
  subtitleMembers: "Members only.",
  subtitleClosed: "Early window closed.",
  testedWeeks: 2,
};

export const RADIANCE_SET_ITEMS: ProductSetItem[] = [
  { id: "i1", name: "Ritual Cleanser", volume: "60ml" },
  { id: "i2", name: "Radiance Serum", volume: "30ml" },
  { id: "i3", name: "Glow Balm", volume: "15ml" },
];

export const PAST_DROPS: PastDrop[] = [
  {
    id: "d1",
    slug: "glow-balm",
    name: "The Glow Balm",
    statusLabel: "Sold out • March",
  },
  {
    id: "d2",
    slug: "hydra-mist",
    name: "Hydra Mist",
    statusLabel: "Sold out • January",
  },
  {
    id: "d3",
    slug: "night-ritual-oil",
    name: "Night Ritual Oil",
    statusLabel: "Sold out • November",
  },
];

export const TESTER_STATUS_HUB = [
  {
    id: "ts1",
    icon: "hourglass" as const,
    title: "Under review",
    meta: "The Radiance Set • applied 2 days ago",
  },
  {
    id: "ts2",
    icon: "box" as const,
    title: "Feedback due",
    meta: "Glow Balm • tested 2 weeks ago",
    writeHref: "/lifestyle/feedback/glow-balm",
  },
];

export const TESTER_HISTORY: TesterHistoryItem[] = [
  {
    id: "th1",
    slug: FEATURED_DROP_SLUG,
    name: "The Radiance Set",
    status: "due",
    statusLabel: "Feedback due now",
    meta: "",
  },
  {
    id: "th2",
    slug: "glow-balm",
    name: "The Glow Balm",
    status: "sent",
    statusLabel: "Feedback sent",
    meta: "March",
  },
  {
    id: "th3",
    slug: "hydra-mist",
    name: "Hydra Mist",
    status: "sent",
    statusLabel: "Feedback sent",
    meta: "January",
  },
];

export const TESTERS_SAID: LifestyleReview[] = [
  {
    id: "r1",
    author: "Kemi A.",
    initials: "KA",
    color: "#E8B4B8",
    rating: 5,
    quote:
      "The balm is the one. Skin felt calmer in about five days and I have stopped reaching for anything else at night.",
  },
  {
    id: "r2",
    author: "Chidera N.",
    initials: "CN",
    color: "#A8C5E8",
    rating: 4,
    quote:
      "Love the serum texture. Wish the cleanser was a touch bigger but the set still feels worth it.",
  },
];

export function getProductBySlug(slug: string): LifestyleProduct | undefined {
  if (slug === FEATURED_PRODUCT.slug) return FEATURED_PRODUCT;
  const past = PAST_DROPS.find((d) => d.slug === slug);
  if (!past) return undefined;
  return {
    ...FEATURED_PRODUCT,
    slug: past.slug,
    name: past.name,
    subtitleMembers: "Past drop.",
    subtitleClosed: "Sold out.",
    testedWeeks: 2,
  };
}

export type LifestyleAsideVariant =
  | "hub"
  | "apply"
  | "feedback"
  | "product-open"
  | "product-closed";

export function lifestyleAsideVariant(
  pathname: string,
  windowParam: string | null
): LifestyleAsideVariant | null {
  if (pathname === "/lifestyle" || pathname === "/lifestyle/") return "hub";
  if (pathname === "/lifestyle/tester/apply") return "apply";
  if (
    pathname.startsWith("/lifestyle/feedback/") &&
    !pathname.endsWith("/thanks")
  ) {
    return "feedback";
  }
  if (
    pathname.startsWith("/lifestyle/feedback/") &&
    pathname.endsWith("/thanks")
  ) {
    return "feedback";
  }
  const productMatch = pathname.match(/^\/lifestyle\/products\/([^/]+)$/);
  if (productMatch) {
    const closed = windowParam === "closed";
    return closed ? "product-closed" : "product-open";
  }
  return null;
}

export function formatNaira(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}