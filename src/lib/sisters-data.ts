export type SisterCategory =
  | "All"
  | "Finances"
  | "Business"
  | "Networking"
  | "Social"
  | "Wellness";

export const SISTER_CATEGORIES: SisterCategory[] = [
  "All",
  "Finances",
  "Business",
  "Networking",
  "Social",
  "Wellness",
];

export type SisterProfile = {
  id: string;
  name: string;
  handle: string;
  role: string;
  location: string;
  city?: string;
  category: Exclude<SisterCategory, "All">;
  initials: string;
  color: string;
  headerClass: string;
  mutualFriends: number;
  /** Recommendations API — spaces in common with viewer */
  sharedSpaceCount?: number;
  /** Recommendations API — e.g. `in_your_spaces`, `similar_profile` */
  recommendationReasons?: string[];
  following?: boolean;
  avatarUrl?: string;
  /** When the API provides a cover; otherwise UI uses `headerClass` gradients. */
  coverImageUrl?: string;
};

export const SISTERS_NEARBY_RAIL: Pick<
  SisterProfile,
  "id" | "name" | "role" | "location" | "initials" | "color"
>[] = [
  {
    id: "aisha",
    name: "Aisha Bello",
    role: "Product Designer",
    location: "Lekki",
    initials: "A",
    color: "#C4A484",
  },
  {
    id: "tobenna",
    name: "Tobenna Okafor",
    role: "Finance Lead",
    location: "Ikeja",
    initials: "T",
    color: "#D4B896",
  },
  {
    id: "ayo",
    name: "Ayo Adebisi",
    role: "Marketing",
    location: "Yaba",
    initials: "A",
    color: "#C9B8A8",
  },
];

export const SPACES_NEAR_YOU_RAIL = [
  {
    id: "lm",
    name: "Lagos Money Circle",
    meta: "5.2k members • Finance",
    tone: "bg-gradient-to-br from-[#8B7355] via-[#A68B6E] to-[#C4A882]",
  },
  {
    id: "mf",
    name: "Mainland Founders",
    meta: "1.1k members • Business",
    tone: "bg-gradient-to-br from-[#7A6B55] via-[#9A8570] to-[#B8A088]",
  },
  {
    id: "iw",
    name: "Island Wellness",
    meta: "800 members • Wellness",
    tone: "bg-gradient-to-br from-[#6E8B73] via-[#8AA890] to-[#A8C4AD]",
  },
] as const;

export const SPACES_ANYONE_CAN_JOIN = [
  { id: "lm", name: "Lagos Money Circle", meta: "5.2k members • Finance" },
  { id: "mf", name: "Mainland Founders", meta: "1.1k members • Business" },
  { id: "iw", name: "Island Wellness", meta: "800 members • Wellness" },
] as const;

export const WHO_TO_FOLLOW_RAIL = [
  {
    id: "nf1",
    name: "Nkechi Okonkwo",
    handle: "@Nkech_!",
    bio: "Building soft life systems for busy founders",
    initials: "N",
    color: "#D4B896",
  },
  {
    id: "nf2",
    name: "Nkechi Okonkwo",
    handle: "@Nkech_!",
    bio: "Building soft life systems for busy founders",
    initials: "N",
    color: "#C4A484",
  },
  {
    id: "nf3",
    name: "Nkechi Okonkwo",
    handle: "@Nkech_!",
    bio: "Building soft life systems for busy founders",
    initials: "N",
    color: "#EB7B5E",
  },
  {
    id: "nf4",
    name: "Nkechi Okonkwo",
    handle: "@Nkech_!",
    bio: "Building soft life systems for busy founders",
    initials: "N",
    color: "#817CE6",
  },
] as const;

const GRADIENTS = [
  "bg-gradient-to-br from-primary-400 via-primary-500 to-primary-700",
  "bg-gradient-to-br from-[#5B8FD4] via-[#4A7FC4] to-[#3A6FA8]",
  "bg-gradient-to-br from-[#4A5568] via-[#5A6578] to-[#2D3748]",
  "bg-gradient-to-br from-secondary-200 via-secondary-400 to-secondary-600",
  "bg-gradient-to-br from-[#6EC4D8] via-tertiary-400 to-[#3A9B8A]",
  "bg-gradient-to-br from-[#E8539B] via-[#D946A8] to-[#9B2C6E]",
] as const;

export const SISTER_PROFILES: SisterProfile[] = [
  {
    id: "aisha",
    name: "Aisha Bello",
    handle: "@aishab",
    role: "Product Designer",
    location: "Lekki, Lagos",
    city: "Lekki",
    category: "Business",
    initials: "A",
    color: "#C4A484",
    headerClass: GRADIENTS[0],
    mutualFriends: 5,
  },
  {
    id: "tobenna",
    name: "Tobenna Okafor",
    handle: "@tobennat",
    role: "Finance Lead",
    location: "Ikoyi, Lagos",
    city: "Ikoyi",
    category: "Finances",
    initials: "T",
    color: "#5B8FD4",
    headerClass: GRADIENTS[1],
    mutualFriends: 5,
  },
  {
    id: "amara",
    name: "Amara Johnson",
    handle: "@amara.j",
    role: "Tech Lead",
    location: "Victoria Island, Lagos",
    city: "Victoria Island",
    category: "Business",
    initials: "A",
    color: "#817CE6",
    headerClass: GRADIENTS[2],
    mutualFriends: 5,
  },
  {
    id: "kemi",
    name: "Kemi Adeyemi",
    handle: "@kemib",
    role: "Content Lead",
    location: "Surulere, Lagos",
    city: "Surulere",
    category: "Social",
    initials: "K",
    color: "#D4A574",
    headerClass: GRADIENTS[3],
    mutualFriends: 5,
  },
  {
    id: "ayo",
    name: "Ayo Adebisi",
    handle: "@ayoad",
    role: "Brand Strategist",
    location: "Yaba, Lagos",
    city: "Yaba",
    category: "Networking",
    initials: "A",
    color: "#C9B8A8",
    headerClass: GRADIENTS[4],
    mutualFriends: 5,
  },
  {
    id: "folake",
    name: "Folake Adeniyi",
    handle: "@flaken",
    role: "Operations Manager",
    location: "Maryland, Lagos",
    city: "Maryland",
    category: "Business",
    initials: "F",
    color: "#EB7B5E",
    headerClass: GRADIENTS[5],
    mutualFriends: 5,
  },
  {
    id: "adesuwa",
    name: "Adesuwa Imasuen",
    handle: "@adesuwai",
    role: "Finance Analyst",
    location: "Lekki, Lagos",
    city: "Lekki",
    category: "Finances",
    initials: "A",
    color: "#3EAA88",
    headerClass: GRADIENTS[0],
    mutualFriends: 3,
  },
  {
    id: "nneka",
    name: "Nneka Opara",
    handle: "@nnkop",
    role: "Product Manager",
    location: "Allen, Lagos",
    city: "Allen",
    category: "Wellness",
    initials: "N",
    color: "#9B98EC",
    headerClass: GRADIENTS[1],
    mutualFriends: 4,
  },
  {
    id: "zainab",
    name: "Zainab Musa",
    handle: "@zainabm",
    role: "Community Lead",
    location: "Ikeja, Lagos",
    city: "Ikeja",
    category: "Social",
    initials: "Z",
    color: "#E0613C",
    headerClass: GRADIENTS[2],
    mutualFriends: 2,
    following: true,
  },
];

export const SEARCH_RECENTS_DEFAULT: Pick<
  SisterProfile,
  "id" | "name" | "handle" | "initials" | "color"
>[] = [
  { id: "kemi", name: "Kemi Adeyemi", handle: "@kemib", initials: "K", color: "#D4A574" },
  { id: "ayo", name: "Ayo Adebisi", handle: "@ayoad", initials: "A", color: "#C9B8A8" },
  { id: "folake", name: "Folake Adeniyi", handle: "@flaken", initials: "F", color: "#EB7B5E" },
];

export function filterSistersByCategory(
  sisters: SisterProfile[],
  category: SisterCategory
): SisterProfile[] {
  if (category === "All") return sisters;
  if (category === "Finances") {
    return sisters.filter((s) => s.category === "Finances");
  }
  return sisters.filter(
    (s) => s.category.toLowerCase() === category.toLowerCase()
  );
}

export function searchSisters(query: string): SisterProfile[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return SISTER_PROFILES.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.handle.toLowerCase().includes(q.replace(/^@/, ""))
  );
}

export const HUB_GEO = {
  lagos: {
    city: "Lagos",
    memberCount: 428,
    subtitle: "428 members within 20km of Lagos",
    filterSubtitle: (cat: string, n: number) =>
      `${n} members in ${cat} within 20km of Lagos`,
    sectionFinance: "In Finance, closest to you",
  },
  jos: {
    city: "Jos",
    memberCount: 0,
    subtitle: "No members within 20km of Jos",
    filterSubtitle: () => "No members within 20km of Jos",
    sectionFinance: "In Finance, closest to you",
  },
} as const;

export type HubGeoKey = keyof typeof HUB_GEO;