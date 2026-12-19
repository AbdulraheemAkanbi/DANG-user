import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Calendar,
  CreditCard,
  MessageSquare,
  Shield,
  Store,
  User,
  Users,
} from "lucide-react";

export type HelpTopicSlug =
  | "account-profile"
  | "membership-billing"
  | "events-hangouts"
  | "learning-hub"
  | "messages-connections"
  | "community-circles"
  | "privacy-security"
  | "business-directory";

export type SupportRequestStatus =
  | "resolved"
  | "in_progress"
  | "not_resolved"
  | "requires_action";

export type HelpFaq = {
  id: string;
  question: string;
  answer: string;
};

export type HelpTopic = {
  slug: HelpTopicSlug;
  title: string;
  description: string;
  hubDescription: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  faqs: HelpFaq[];
};

export type SupportRequest = {
  id: string;
  ticketId: string;
  subject: string;
  body: string;
  category: string;
  categorySlug: HelpTopicSlug;
  status: SupportRequestStatus;
  submittedAt: string;
  submittedTime: string;
  lastUpdated: string;
  relativeTime: string;
  attachments?: { name: string; size: string }[];
};

export type SupportMessage = {
  id: string;
  from: "user" | "support";
  text: string;
  time: string;
  dateLabel?: string;
};

export const HELP_POPULAR_LINKS = [
  { label: "Refund policy", href: "/help/topics/membership-billing" },
  { label: "Join a circle", href: "/help/topics/community-circles" },
  { label: "Reset password", href: "/help/topics/account-profile" },
] as const;

export const HELP_TOPICS: HelpTopic[] = [
  {
    slug: "account-profile",
    title: "Account & Profile",
    description:
      "Manage your profile, password, privacy settings and account information.",
    hubDescription: "Profile, login, verification and username changes.",
    icon: User,
    iconBg: "bg-violet-100",
    iconColor: "text-violet-600",
    faqs: [
      {
        id: "1",
        question: "Why was my payment declined?",
        answer:
          "Go to Settings -> Subscription -> Cancel Subscription, then re-add a valid card. Contact your bank if it keeps failing.",
      },
      {
        id: "2",
        question: "How do I update my account information?",
        answer:
          "Open Settings -> Account, edit your details, then save. Some fields may require verification.",
      },
      {
        id: "3",
        question: "How can I reset my password?",
        answer:
          "On the sign-in screen tap Forgot password, enter your email or phone, enter the 6-digit code we send you, then choose a new password. You can also use the reset link in your email if we send one.",
      },
      {
        id: "4",
        question: "Where can I change my privacy settings?",
        answer:
          "Go to Settings -> Privacy to control who can message you and what appears on your profile.",
      },
      {
        id: "5",
        question: "How do I verify my profile?",
        answer:
          "Settings -> Verification walks you through ID or social verification steps.",
      },
      {
        id: "6",
        question: "Can I change my username?",
        answer:
          "Usernames can be changed once every 30 days under Settings -> Profile -> Username.",
      },
    ],
  },
  {
    slug: "membership-billing",
    title: "Membership & Billing",
    description:
      "Manage your subscription, payments, billing information and receipts.",
    hubDescription: "Plans, payments, receipts and refunds.",
    icon: CreditCard,
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    faqs: [
      {
        id: "1",
        question: "Why was my payment declined?",
        answer:
          "Go to Settings -> Subscription -> Cancel Subscription, then re-add a valid card. Contact your bank if it keeps failing.",
      },
      {
        id: "2",
        question: "What should I do if my payment is declined?",
        answer:
          "Confirm your card details, try another payment method, or contact support with your receipt.",
      },
      {
        id: "3",
        question: "Can I update my billing information?",
        answer:
          "Yes — Settings -> Subscription -> Payment method lets you add or remove cards.",
      },
      {
        id: "4",
        question: "How do I download my receipts?",
        answer:
          "Settings -> Billing -> Receipts lists downloadable PDFs for each charge.",
      },
      {
        id: "5",
        question: "How do I upgrade or downgrade my plan?",
        answer:
          "Open Settings -> Subscription -> Change plan and pick a new tier. Changes prorate on your next cycle.",
      },
      {
        id: "6",
        question: "How do refunds work?",
        answer:
          "Eligible refunds are reviewed within 5–7 business days. See our refund policy in Membership help.",
      },
    ],
  },
  {
    slug: "events-hangouts",
    title: "Events & Hangouts",
    description:
      "Registration, virtual access, cancellations, refunds and recordings.",
    hubDescription: "Find events, join virtually and manage tickets.",
    icon: Calendar,
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
    faqs: [
      {
        id: "1",
        question: "How do I find upcoming events?",
        answer:
          "Use Events in the sidebar or search from the top bar to browse by date, topic or host.",
      },
      {
        id: "2",
        question: "How do I register for an event?",
        answer:
          "Open the event page and tap Register. Free events confirm instantly; paid events go through checkout.",
      },
      {
        id: "3",
        question: "Where can I see events I registered for?",
        answer:
          "Profile -> Events -> Registered lists everything with join links when they go live.",
      },
      {
        id: "4",
        question: "How do I join a virtual event?",
        answer:
          "From the event page or your Registered list, tap Join when the host opens the room.",
      },
      {
        id: "5",
        question: "Can I cancel my registration?",
        answer:
          "Yes before the event starts — event page -> Manage registration -> Cancel, subject to the host policy.",
      },
      {
        id: "6",
        question: "Are recordings available after live events?",
        answer:
          "If the host enables it, recordings appear on the event page within 48 hours.",
      },
    ],
  },
  {
    slug: "learning-hub",
    title: "Learning Hub",
    description:
      "Get help with courses, progress, certificates and resources.",
    hubDescription: "Enrol, track progress and earn certificates.",
    icon: BookOpen,
    iconBg: "bg-sky-100",
    iconColor: "text-sky-600",
    faqs: [
      {
        id: "1",
        question: "How do I find courses?",
        answer:
          "Go to Learning Hub to browse available courses, lessons, and learning resources.",
      },
      {
        id: "2",
        question: "How do I enrol in a course?",
        answer: "Open a course and tap Enrol. Premium courses may require membership.",
      },
      {
        id: "3",
        question: "Where can I see my courses?",
        answer: "Learning Hub -> My learning lists in-progress and completed courses.",
      },
      {
        id: "4",
        question: "Is my learning progress saved automatically?",
        answer: "Yes — progress syncs when you are online and resumes where you left off.",
      },
      {
        id: "5",
        question: "Can I download a certificate?",
        answer:
          "After completing a course, open the course page and tap Download certificate.",
      },
      {
        id: "6",
        question: "What devices can I use for courses?",
        answer: "Web, iOS and Android apps support video lessons and quizzes.",
      },
    ],
  },
  {
    slug: "messages-connections",
    title: "Messages & Connections",
    description:
      "Get help with messages, message requests, connections, blocking and reporting.",
    hubDescription: "DMs, requests, blocking and exports.",
    icon: MessageSquare,
    iconBg: "bg-violet-100",
    iconColor: "text-violet-600",
    faqs: [
      {
        id: "1",
        question: "How do I send someone a message?",
        answer:
          "Open their profile and tap Message, or use Chat -> New message to search for a sister.",
      },
      {
        id: "2",
        question: "Can I send photos or files?",
        answer:
          "Yes in personal chat — tap + in the composer. Some circles restrict attachments.",
      },
      {
        id: "3",
        question: "How do I accept a message request?",
        answer: "Chat -> Requests shows pending threads. Tap Accept or Decline.",
      },
      {
        id: "4",
        question: "How can I export my data?",
        answer:
          "Settings -> Privacy -> Download your data starts an export we email when ready.",
      },
      {
        id: "5",
        question: "How do I block or report someone?",
        answer:
          "Profile -> ⋯ -> Block or Report. Blocked users cannot message you.",
      },
      {
        id: "6",
        question: "How do I delete my account?",
        answer:
          "Settings -> Account -> Delete account. This is permanent after a 14-day grace period.",
      },
    ],
  },
  {
    slug: "community-circles",
    title: "Community & Private Circles",
    description:
      "Learn about posting, commenting, joining circles and community guidelines.",
    hubDescription: "Circles, guidelines, moderation and reports.",
    icon: Users,
    iconBg: "bg-pink-100",
    iconColor: "text-pink-600",
    faqs: [
      {
        id: "1",
        question: "How do I join a private circle?",
        answer:
          "Go to the circle page and tap Request to Join. You'll be notified once approved.",
      },
      {
        id: "2",
        question: "How do I leave a circle?",
        answer: "Circle settings -> Leave circle. You can re-request to join later.",
      },
      {
        id: "3",
        question: "Can I create my own circle?",
        answer:
          "Eligible members can start a circle from Private Circles -> New circle.",
      },
      {
        id: "4",
        question: "What are the community guidelines?",
        answer:
          "Be respectful, no spam or self-promotion. Full guidelines live in each circle's rules panel.",
      },
      {
        id: "5",
        question: "How do I report a post or comment?",
        answer: "Tap ⋯ on the post -> Report and pick a reason. Moderators are notified.",
      },
      {
        id: "6",
        question: "Why was my post removed?",
        answer:
          "It may have broken guidelines. You'll get an in-app notice with an appeal link if available.",
      },
    ],
  },
  {
    slug: "privacy-security",
    title: "Privacy & Security",
    description:
      "Manage your password, account security, personal data and privacy.",
    hubDescription: "2FA, sessions, data rights and reports.",
    icon: Shield,
    iconBg: "bg-teal-100",
    iconColor: "text-teal-600",
    faqs: [
      {
        id: "1",
        question: "How does Dang protect my data?",
        answer:
          "Your data is encrypted at rest and in transit using industry-standard security measures.",
      },
      {
        id: "2",
        question: "How do I turn on two-factor authentication?",
        answer: "Settings -> Security -> Two-factor authentication -> Set up.",
      },
      {
        id: "3",
        question: "Who can see my profile?",
        answer:
          "Control visibility under Settings -> Privacy -> Profile visibility.",
      },
      {
        id: "4",
        question: "How do I review active sessions?",
        answer:
          "Settings -> Security -> Active sessions shows devices. Sign out of any you don't recognise.",
      },
      {
        id: "5",
        question: "How can I download my data?",
        answer:
          "Settings -> Privacy -> Download your data. We'll email a link when your export is ready.",
      },
      {
        id: "6",
        question: "How do I report a security issue?",
        answer:
          "Email security@dang.app or use Contact Support with category Privacy & Security.",
      },
    ],
  },
  {
    slug: "business-directory",
    title: "Business & Directory",
    description:
      "List your business, update your directory profile and discovery settings.",
    hubDescription: "Directory listings, cards and visibility.",
    icon: Store,
    iconBg: "bg-amber-100",
    iconColor: "text-amber-700",
    faqs: [
      {
        id: "1",
        question: "How do I add my business to the directory?",
        answer:
          "Profile -> My business card -> Add listing and complete verification.",
      },
      {
        id: "2",
        question: "Can I edit my listing after publishing?",
        answer: "Yes — open your business card and tap Edit listing.",
      },
      {
        id: "3",
        question: "How are businesses ranked in search?",
        answer:
          "Relevance, completeness of profile and community engagement affect ranking.",
      },
      {
        id: "4",
        question: "Is there a fee for directory listings?",
        answer:
          "Basic listings are free; featured placement may require a premium plan.",
      },
      {
        id: "5",
        question: "How do I hide my business temporarily?",
        answer: "Business card settings -> Visibility -> Pause listing.",
      },
      {
        id: "6",
        question: "Who can see my contact details?",
        answer:
          "You choose in business settings — public, connections only or hidden.",
      },
    ],
  },
];

export const SUPPORT_REQUESTS: SupportRequest[] = [
  {
    id: "dng-13456",
    ticketId: "#DNG-13456",
    subject: "Premium membership not showing",
    body: "I paid for the premium membership but it hasn't reflected yet. How can I resolve this?",
    category: "Membership & Billing",
    categorySlug: "membership-billing",
    status: "resolved",
    submittedAt: "Aug 1, 2024",
    submittedTime: "09:25 pm",
    lastUpdated: "10 mins ago",
    relativeTime: "2 hrs ago",
    attachments: [{ name: "screenshot.png", size: "2.4 MB" }],
  },
  {
    id: "dng-13457",
    ticketId: "#DNG-13457",
    subject: "App crashes on startup",
    body: "The app closes immediately after opening on my Android device.",
    category: "Technical Issue",
    categorySlug: "account-profile",
    status: "in_progress",
    submittedAt: "Aug 2, 2024",
    submittedTime: "10:15 am",
    lastUpdated: "30 mins ago",
    relativeTime: "30 mins ago",
  },
  {
    id: "dng-13458",
    ticketId: "#DNG-13458",
    subject: "Unable to upload profile picture",
    body: "Every time I select a photo the upload fails at 90%.",
    category: "Account & Profile",
    categorySlug: "account-profile",
    status: "not_resolved",
    submittedAt: "Jul 30, 2024",
    submittedTime: "02:00 pm",
    lastUpdated: "3 hrs ago",
    relativeTime: "3 hrs ago",
  },
  {
    id: "dng-13459",
    ticketId: "#DNG-13459",
    subject: "Incorrect order total",
    body: "My receipt shows a different amount than what I agreed to at checkout.",
    category: "Payments",
    categorySlug: "membership-billing",
    status: "requires_action",
    submittedAt: "Jul 29, 2024",
    submittedTime: "11:40 am",
    lastUpdated: "1 day ago",
    relativeTime: "1 day ago",
  },
  {
    id: "dng-13460",
    ticketId: "#DNG-13460",
    subject: "Refund for event ticket",
    body: "I need a refund for an event that was cancelled by the host.",
    category: "Events & Hangouts",
    categorySlug: "events-hangouts",
    status: "resolved",
    submittedAt: "Jul 28, 2024",
    submittedTime: "04:20 pm",
    lastUpdated: "2 days ago",
    relativeTime: "2 days ago",
  },
];

export const SUPPORT_MESSAGES: Record<string, SupportMessage[]> = {
  "dng-13456": [
    {
      id: "m1",
      from: "user",
      text: "App crashes on startup. The app closes immediately after opening on my Android device.",
      time: "11:25",
      dateLabel: "1 Aug",
    },
    {
      id: "m2",
      from: "support",
      text: "Hello Amy 👋, thank you for reaching out. Our team has received your request (#DNG-13456) and we are looking into it.",
      time: "11:25",
    },
    {
      id: "m3",
      from: "user",
      text: "Hello, thank you. I'm looking forward to your response.",
      time: "11:26",
    },
    {
      id: "m4",
      from: "support",
      text: "Good news — your premium membership is now active on your account. Please log out and back in if you don't see it yet.",
      time: "11:40",
    },
  ],
  "dng-13457": [
    {
      id: "m1",
      from: "support",
      text: "We're investigating the crash logs you sent. Can you confirm your device OS version?",
      time: "10:20",
      dateLabel: "Today",
    },
  ],
};

export const CONTACT_CATEGORIES = [
  "Account & Profile",
  "Membership & Billing",
  "Events & Hangouts",
  "Learning Hub",
  "Messages & Connections",
  "Community & Private Circles",
  "Privacy & Security",
  "Business & Directory",
  "Technical Issue",
] as const;

export const OTHER_CONTACT_WAYS = [
  {
    label: "Live chat",
    sub: "Avg. reply in 5 mins",
    iconBg: "bg-violet-100",
    iconColor: "text-violet-600",
  },
  {
    label: "Email",
    sub: "support@dang.app",
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
  },
  {
    label: "Help articles",
    sub: "Browse 120+ answers",
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    href: "/help",
  },
] as const;

export const LAST_SUBMITTED_REF = "#DNG-13456";

export function getHelpTopic(slug: string): HelpTopic | undefined {
  return HELP_TOPICS.find((t) => t.slug === slug);
}

export function getSupportRequest(id: string): SupportRequest | undefined {
  return SUPPORT_REQUESTS.find((r) => r.id === id || r.ticketId === id);
}

export function getRequestSummary() {
  const total = SUPPORT_REQUESTS.length;
  const inProgress = SUPPORT_REQUESTS.filter(
    (r) => r.status === "in_progress" || r.status === "requires_action"
  ).length;
  const resolved = SUPPORT_REQUESTS.filter((r) => r.status === "resolved").length;
  const open = SUPPORT_REQUESTS.filter(
    (r) =>
      r.status === "in_progress" ||
      r.status === "not_resolved" ||
      r.status === "requires_action"
  ).length;
  return { total, inProgress, resolved, open };
}

export type RequestsTabFilter = "all" | "in_progress" | "resolved";

export function parseRequestsTab(value: string | null): RequestsTabFilter {
  if (value === "in_progress" || value === "resolved") return value;
  return "all";
}

export function filterRequests(
  tab: RequestsTabFilter,
  query: string
): SupportRequest[] {
  let list = SUPPORT_REQUESTS;
  if (tab === "in_progress") {
    list = list.filter(
      (r) =>
        r.status === "in_progress" ||
        r.status === "not_resolved" ||
        r.status === "requires_action"
    );
  } else if (tab === "resolved") {
    list = list.filter((r) => r.status === "resolved");
  }
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter(
    (r) =>
      r.subject.toLowerCase().includes(q) ||
      r.ticketId.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q)
  );
}

export const STATUS_LABELS: Record<SupportRequestStatus, string> = {
  resolved: "Resolved",
  in_progress: "In Progress",
  not_resolved: "Not Resolved",
  requires_action: "Requires action",
};