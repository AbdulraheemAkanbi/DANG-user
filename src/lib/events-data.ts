export type EventCategory =
  | "Finance"
  | "Wellness"
  | "Motherhood"
  | "Networking"
  | "Career"
  | "Business"
  | "Virtual";

export type EventFormat = "in_person" | "virtual";

export type MyEventsFilter = "upcoming" | "saved" | "completed" | "cancelled";

export type EventsHubTab = "discover" | "my";

export type EventDetailTab =
  | "about"
  | "agenda"
  | "speakers"
  | "requirements"
  | "faqs"
  | "location";

export type DangEvent = {
  id: string;
  slug: string;
  title: string;
  host: string;
  hostHandle: string;
  categories: EventCategory[];
  format: EventFormat;
  /** Raw API `locationType` when present (e.g. VIRTUAL). */
  locationType?: string;
  date: string;
  time: string;
  endTime?: string;
  duration: string;
  location: string;
  city: string;
  priceLabel: string;
  priceMinor?: number;
  currency?: string;
  isFree: boolean;
  /** True when the API sends a finite capacity (limited seats). */
  hasLimitedSeats?: boolean;
  seatsTotal: number;
  seatsTaken: number;
  seatsLabel?: string;
  featured?: boolean;
  organizer: string;
  description: string;
  learnings: string[];
  highlights: string[];
  imageGradient: string;
  imageUrl?: string;
  isFull?: boolean;
  isSaved?: boolean;
  isOnWaitlist?: boolean;
  userTicketId?: string;
  startsAt?: string;
  endsAt?: string;
  platformUrl?: string;
  eventType?: string;
  transitInfo?: string;
  parkingInfo?: string;
  emergencyContact?: string;
  organizerContact?: string;
  /** API: Daily live room provisioned for this event. */
  hasLiveRoom?: boolean;
  /** API: session started (live now). */
  liveStartedAt?: string;
};

export type AgendaItem = {
  id: string;
  start: string;
  end: string;
  title: string;
  description: string;
};

export type EventSpeaker = {
  id: string;
  name: string;
  role: string;
  company: string;
  tag: string;
  tagTone: "violet" | "sky" | "orange" | "emerald";
  initials: string;
  color: string;
  avatarUrl?: string;
};

export type EventFaq = { id: string; question: string; answer: string };

export type MyEventRegistration = {
  eventId: string;
  status: "registered" | "saved" | "completed" | "cancelled";
  ticketId?: string;
  daysRemaining?: number;
  hasRecording?: boolean;
};

export const EVENT_CATEGORIES: EventCategory[] = [
  "Finance",
  "Business",
  "Networking",
  "Motherhood",
  "Career",
  "Wellness",
  "Virtual",
];

export const DISCOVER_CHIP_ALL = "All" as const;

export const FEATURED_EVENT_SLUG = "women-in-finance-leadership-summit";

export const EVENTS: DangEvent[] = [
  {
    id: "evt-1",
    slug: FEATURED_EVENT_SLUG,
    title: "Women in Finance Leadership Summit",
    host: "TechHer Collectives",
    hostHandle: "techher",
    categories: ["Finance", "Career"],
    format: "in_person",
    date: "Jul 24, 2026",
    time: "10:00 AM",
    endTime: "1:00 PM",
    duration: "3 hrs",
    location: "The Civic Centre, Victoria Island",
    city: "Lagos",
    priceLabel: "₦25,000",
    priceMinor: 25000,
    currency: "NGN",
    isFree: false,
    seatsTotal: 200,
    seatsTaken: 155,
    seatsLabel: "5 seats left",
    featured: true,
    organizer: "TechHer Collective",
    description:
      "Join leading women in finance for a day of insight, networking, and practical strategies for career growth and wealth building.",
    learnings: ["Investing 101", "Wealth building", "Career growth", "Industry insights"],
    highlights: [
      "Expert-led sessions",
      "Networking with peers",
      "Practical workshops",
      "Q&A with industry leaders",
    ],
    imageGradient: "from-violet-400 to-fuchsia-500",
  },
  {
    id: "evt-2",
    slug: "mindful-motherhood-circle",
    title: "Mindful Motherhood Circle",
    host: "MamaWell",
    hostHandle: "mamawell",
    categories: ["Motherhood", "Wellness"],
    format: "virtual",
    date: "Jul 26, 2026",
    time: "2:00 PM",
    duration: "1.5 hrs",
    location: "Virtual",
    city: "Virtual",
    priceLabel: "Free",
    isFree: true,
    seatsTotal: 80,
    seatsTaken: 68,
    seatsLabel: "12 seats left",
    organizer: "MamaWell",
    description: "A supportive virtual circle for mothers balancing wellness and community.",
    learnings: ["Mindfulness", "Community support", "Self-care routines"],
    highlights: ["Guided reflection", "Small group breakouts"],
    imageGradient: "from-sky-400 to-teal-400",
  },
  {
    id: "evt-3",
    slug: "women-in-tech-leadership-summit",
    title: "Women in Tech Leadership Summit",
    host: "SheCode Africa",
    hostHandle: "shecode",
    categories: ["Career", "Networking"],
    format: "in_person",
    date: "Jul 24, 2026",
    time: "10:00 AM",
    duration: "3 hrs",
    location: "Landmark Event Centre",
    city: "Lagos",
    priceLabel: "Free",
    isFree: true,
    seatsTotal: 300,
    seatsTaken: 120,
    seatsLabel: "180 seats left",
    organizer: "SheCode Africa",
    description: "Leadership talks and panels for women building careers in technology.",
    learnings: ["Leadership", "Technical growth", "Mentorship"],
    highlights: ["Keynotes", "Panel discussions"],
    imageGradient: "from-orange-400 to-rose-400",
  },
  {
    id: "evt-4",
    slug: "wealth-builders-workshop",
    title: "Wealth Builders Workshop",
    host: "Finance Sisters",
    hostHandle: "financesisters",
    categories: ["Finance"],
    format: "in_person",
    date: "Aug 8, 2026",
    time: "11:00 AM",
    duration: "2 hrs",
    location: "Ikeja GRA",
    city: "Lagos",
    priceLabel: "₦15,000",
    priceMinor: 15000,
    currency: "NGN",
    isFree: false,
    seatsTotal: 50,
    seatsTaken: 45,
    seatsLabel: "5 seats left",
    organizer: "Finance Sisters",
    description: "Hands-on workshop on budgeting, investing, and long-term wealth.",
    learnings: ["Budgeting", "Investing basics"],
    highlights: ["Workbooks included"],
    imageGradient: "from-amber-400 to-orange-500",
  },
  {
    id: "evt-5",
    slug: "women-leadership-roundtable",
    title: "Women & Leadership Monthly Roundtable",
    host: "Ifedayo Agora",
    hostHandle: "ifedayo",
    categories: ["Career", "Networking"],
    format: "virtual",
    date: "Jul 26, 2026",
    time: "2:00 PM",
    duration: "2 hrs",
    location: "Virtual",
    city: "Virtual",
    priceLabel: "Free",
    isFree: true,
    seatsTotal: 100,
    seatsTaken: 100,
    seatsLabel: "Full",
    organizer: "Ifedayo Agora",
    description: "Monthly roundtable on leadership challenges and wins.",
    learnings: ["Peer learning", "Leadership skills"],
    highlights: ["Session recording available"],
    imageGradient: "from-violet-300 to-purple-500",
  },
  {
    id: "evt-6",
    slug: "startup-pitch-night",
    title: "Startup Pitch Night for Women Founders",
    host: "FoundHer",
    hostHandle: "foundher",
    categories: ["Business", "Networking"],
    format: "in_person",
    date: "Aug 15, 2026",
    time: "6:00 PM",
    duration: "3 hrs",
    location: "Yaba",
    city: "Lagos",
    priceLabel: "₦10,000",
    priceMinor: 10000,
    currency: "NGN",
    isFree: false,
    seatsTotal: 120,
    seatsTaken: 40,
    seatsLabel: "80 seats left",
    organizer: "FoundHer",
    description: "Pitch, feedback, and investor introductions for women-led startups.",
    learnings: ["Pitching", "Fundraising basics"],
    highlights: ["Live feedback panel"],
    imageGradient: "from-emerald-400 to-cyan-500",
  },
];

export const MY_REGISTRATIONS: MyEventRegistration[] = [
  { eventId: "evt-3", status: "registered", ticketId: "EVT-2025-0001", daysRemaining: 4 },
  { eventId: "evt-1", status: "registered", ticketId: "EVT-2025-0003", daysRemaining: 4 },
  { eventId: "evt-2", status: "registered", ticketId: "EVT-2025-0002", daysRemaining: 6 },
  { eventId: "evt-2", status: "saved" },
  { eventId: "evt-4", status: "saved" },
  { eventId: "evt-6", status: "saved" },
  { eventId: "evt-5", status: "completed", hasRecording: true },
  { eventId: "evt-1", status: "completed", hasRecording: false },
];

export const AGENDA: Record<string, AgendaItem[]> = {
  [FEATURED_EVENT_SLUG]: [
    {
      id: "1",
      start: "9:30 AM",
      end: "10:00 AM",
      title: "Registration & Coffee",
      description: "Check in and network with fellow attendees.",
    },
    {
      id: "2",
      start: "10:00 AM",
      end: "10:45 AM",
      title: "Opening Keynote",
      description: "Setting the vision for women in finance leadership.",
    },
    {
      id: "3",
      start: "11:00 AM",
      end: "12:00 PM",
      title: "Panel Discussion",
      description: "Industry leaders discuss breaking barriers.",
    },
    {
      id: "4",
      start: "12:00 PM",
      end: "1:00 PM",
      title: "Networking Lunch",
      description: "Catered lunch and facilitated networking.",
    },
  ],
};

export const SPEAKERS: Record<string, EventSpeaker[]> = {
  [FEATURED_EVENT_SLUG]: [
    {
      id: "s1",
      name: "Ada Nwosu",
      role: "Keynote Speaker",
      company: "Flutterwave",
      tag: "Keynote",
      tagTone: "violet",
      initials: "AN",
      color: "#817CE6",
    },
    {
      id: "s2",
      name: "Ruth Kareem",
      role: "Panelist",
      company: "Kai Collective",
      tag: "Panel",
      tagTone: "sky",
      initials: "RK",
      color: "#5BB5E8",
    },
    {
      id: "s3",
      name: "Funke Adeyemi",
      role: "Workshop Lead",
      company: "Google",
      tag: "Workshop",
      tagTone: "orange",
      initials: "FA",
      color: "#F5A623",
    },
  ],
};

export const REQUIREMENTS: Record<string, string[]> = {
  [FEATURED_EVENT_SLUG]: [
    "Valid ID for in-person check-in",
    "Laptop or device for virtual sessions",
    "Pre-reading materials (emailed 48hrs prior)",
    "Comfortable attire (business casual)",
    "Any questions you'd like to ask the speakers",
  ],
};

export const EVENT_FAQS: Record<string, EventFaq[]> = {
  [FEATURED_EVENT_SLUG]: [
    {
      id: "1",
      question: "Can I attend with a guest?",
      answer:
        "Plus-ones must register separately so we can plan seating and materials.",
    },
    {
      id: "2",
      question: "What is the refund policy?",
      answer: "Full refund up to 7 days before the event; 50% within 48 hours.",
    },
    {
      id: "3",
      question: "Do you have any accessibility accommodations?",
      answer:
        "Yes — contact the host before the event and we will arrange what you need at the venue.",
    },
  ],
};

export const CALENDAR_MARKERS: Record<string, "registered" | "available" | "full" | "past"> = {
  "2026-07-05": "past",
  "2026-07-08": "available",
  "2026-07-24": "registered",
  "2026-07-26": "available",
  "2026-07-29": "full",
};

export const RECENT_SEARCHES = [
  "leadership",
  "wellness retreat",
  "money circle",
  "virtual workshops",
];

export function getEventBySlug(slug: string): DangEvent | undefined {
  return EVENTS.find((e) => e.slug === slug);
}

export function getEventById(id: string): DangEvent | undefined {
  return EVENTS.find((e) => e.id === id);
}

export function parseEventsHubTab(v: string | null): EventsHubTab {
  return v === "my" ? "my" : "discover";
}

export function parseMyEventsFilter(v: string | null): MyEventsFilter {
  if (v === "saved" || v === "completed" || v === "cancelled") return v;
  return "upcoming";
}

export function parseDetailTab(v: string | null): EventDetailTab {
  const tabs: EventDetailTab[] = [
    "about",
    "agenda",
    "speakers",
    "requirements",
    "faqs",
    "location",
  ];
  if (v && tabs.includes(v as EventDetailTab)) return v as EventDetailTab;
  return "about";
}

export function myEventsForFilter(filter: MyEventsFilter) {
  const statusMap: Record<MyEventsFilter, MyEventRegistration["status"][]> = {
    upcoming: ["registered"],
    saved: ["saved"],
    completed: ["completed"],
    cancelled: ["cancelled"],
  };
  const regs = MY_REGISTRATIONS.filter((r) =>
    statusMap[filter].includes(r.status)
  );
  return regs
    .map((r) => {
      const event = getEventById(r.eventId);
      return event ? { reg: r, event } : null;
    })
    .filter(Boolean) as { reg: MyEventRegistration; event: DangEvent }[];
}

export function myEventsCounts() {
  return {
    upcoming: MY_REGISTRATIONS.filter((r) => r.status === "registered").length,
    saved: MY_REGISTRATIONS.filter((r) => r.status === "saved").length,
    completed: MY_REGISTRATIONS.filter((r) => r.status === "completed").length,
    cancelled: MY_REGISTRATIONS.filter((r) => r.status === "cancelled").length,
  };
}

export const TICKET_PAID_AMOUNT = "₦26,500";
export const DEFAULT_TICKET_ID = "EVT-2025-0003";