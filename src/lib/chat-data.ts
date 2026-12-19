import type { DangLinkPreview, ParsedDangLink } from "@/lib/chat/dang-link-preview";

export type MessagesTab = "personal" | "group";

export type PersonalThread = {
  id: string;
  name: string;
  handle: string;
  initials: string;
  color: string;
  avatarUrl?: string;
  preview: string;
  time: string;
  unread?: number;
  online?: boolean;
  previewIcon?: "mic" | "photo" | "link";
};

export type GroupThread = {
  id: string;
  name: string;
  preview: string;
  time: string;
  unread?: number;
  starred?: boolean;
  memberCount: number;
  activeCount: number;
  private: boolean;
  tagline: string;
  host?: string;
};

export type MessageReaction = { emoji: string; count: number };

export type ChatMediaItem = {
  url: string;
  mediaType: "image" | "video" | "file";
  title?: string;
};

export type ChatMessage =
  | {
      id: string;
      kind: "text-in";
      sender: string;
      senderInitials: string;
      senderColor: string;
      senderAvatarUrl?: string;
      admin?: boolean;
      time: string;
      text: string;
      quote?: string;
      reactions?: MessageReaction[];
    }
  | {
      id: string;
      kind: "text-out";
      time: string;
      text: string;
      receipt?: "sent" | "read";
      reactions?: MessageReaction[];
    }
  | {
      id: string;
      kind: "audio-call-ended";
      time: string;
      duration: string;
    }
  | {
      id: string;
      kind: "missed-video";
      time: string;
    }
  | {
      id: string;
      kind: "voice-note-out" | "voice-note-in";
      time: string;
      duration: string;
      url: string;
      receipt?: "sent" | "read";
    }
  | {
      id: string;
      kind: "link-card-out";
      time: string;
      title: string;
      url: string;
      href?: string;
      imageTone: string;
      imageUrl?: string;
      sent?: boolean;
      receipt?: "sent" | "read";
    }
  | {
      id: string;
      kind: "link-card-in";
      time: string;
      title: string;
      url: string;
      href?: string;
      imageTone: string;
      imageUrl?: string;
    }
  | {
      id: string;
      kind: "link-preview";
      time: string;
      outbound: boolean;
      parsed: ParsedDangLink;
      preview?: DangLinkPreview;
      receipt?: "sent" | "read";
    }
  | {
      id: string;
      kind: "media-out" | "media-in";
      time: string;
      mediaType: "image" | "video" | "file";
      url: string;
      title?: string;
      /** All attachments on this message (multi-image upload, etc.). */
      mediaItems?: ChatMediaItem[];
      caption?: string;
      receipt?: "sent" | "read";
    }
  | {
      id: string;
      kind: "divider-date";
      label: string;
    }
  | {
      id: string;
      kind: "divider-new";
    }
  | {
      id: string;
      kind: "audio-call-live";
      starter: string;
      listening: number;
    };

export const DEFAULT_PERSONAL_THREAD_ID = "aisha";
export const DEFAULT_GROUP_THREAD_ID = "inner-circle";

export const PERSONAL_THREADS: PersonalThread[] = [
  {
    id: "inner-circle-promo",
    name: "Inner Circle",
    handle: "",
    initials: "IC",
    color: "#817CE6",
    preview: "Private · Hosted by Ifedayo",
    time: "",
    online: false,
  },
  {
    id: "aisha",
    name: "Aisha Aminu",
    handle: "@aisha",
    initials: "A",
    color: "#E8B4B8",
    preview: "Hello, thank you. I'm looking forward...",
    time: "12:25",
    online: true,
  },
  {
    id: "fereedah",
    name: "Fereedah Bello",
    handle: "@fereedah",
    initials: "F",
    color: "#A8C5E8",
    preview: "Sent a link",
    time: "11:40",
    previewIcon: "link",
    online: true,
  },
  {
    id: "chioma",
    name: "Chioma Ometu",
    handle: "@chioma",
    initials: "C",
    color: "#C5E8A8",
    preview: "Another quote?",
    time: "Yesterday",
    online: false,
  },
  {
    id: "vivian",
    name: "Vivian Ademola",
    handle: "@vivian",
    initials: "V",
    color: "#E8D4B4",
    preview: "Photo",
    time: "Mon",
    unread: 1,
    previewIcon: "photo",
    online: false,
  },
];

export const GROUP_THREADS: GroupThread[] = [
  {
    id: "inner-circle",
    name: "Inner Circle",
    preview: "Ife: The session starts at 7...",
    time: "12:25",
    unread: 2,
    starred: true,
    memberCount: 187,
    activeCount: 12,
    private: true,
    tagline: "Officially wealthy women. 💰",
    host: "Ifedayo Agoro",
  },
];

export const PERSONAL_MESSAGES: Record<string, ChatMessage[]> = {
  aisha: [
    {
      id: "m1",
      kind: "text-in",
      sender: "Aisha",
      senderInitials: "AA",
      senderColor: "#E8B4B8",
      time: "11:25",
      text: "Hi, how are you doing today?",
      quote: "Hello",
    },
    {
      id: "m2",
      kind: "audio-call-ended",
      time: "11:26",
      duration: "1hr 45min 23sec",
    },
    {
      id: "m3",
      kind: "missed-video",
      time: "11:28",
    },
    {
      id: "m4",
      kind: "voice-note-out",
      time: "11:30",
      duration: "02:12",
      url: "",
    },
    {
      id: "m5",
      kind: "link-card-out",
      time: "11:32",
      title: "Women in Tech Leadership Summit",
      url: "https://dang.example/events/women-in-tech",
      imageTone: "from-violet-400 to-purple-600",
      sent: true,
    },
    { id: "m6", kind: "divider-new" },
  ],
};

export const GROUP_MESSAGES: Record<string, ChatMessage[]> = {
  "inner-circle": [
    { id: "d1", kind: "divider-date", label: "1 Aug" },
    {
      id: "g1",
      kind: "text-in",
      sender: "Ife",
      senderInitials: "IF",
      senderColor: "#817CE6",
      admin: true,
      time: "02:22 AM",
      text: "Helloooooo 🤍 The session starts at 7 but come a bit early if you can.",
      reactions: [
        { emoji: "❤️", count: 8 },
        { emoji: "👍", count: 22 },
        { emoji: "😮", count: 8 },
      ],
    },
    {
      id: "g2",
      kind: "text-out",
      time: "04:34 AM",
      text: "Every woman has something to say about balance, but nobody ever explains it.",
      reactions: [{ emoji: "❤️", count: 8 }],
    },
    {
      id: "g3",
      kind: "text-in",
      sender: "Fereedah",
      senderInitials: "FB",
      senderColor: "#C4A484",
      time: "12:16 PM",
      text: "That's because we spend so much time proving ourselves, we forget that balance looks different for everyone.",
      reactions: [{ emoji: "👍", count: 4 }],
    },
    { id: "g4", kind: "divider-new" },
    {
      id: "g5",
      kind: "audio-call-live",
      starter: "Daniella",
      listening: 6,
    },
  ],
};

export const QUICK_REPLIES = [
  "Yes, I'm going! 🙌",
  "Not sure yet",
  "Tell me more!",
  "Love that idea 💜",
] as const;

export const CIRCLE_RULES = [
  "Treat everyone with respect — no bullying, harassment or hate speech.",
  "Stay on topic. This circle is for careers, money and building in community.",
  "What's shared here stays here. No screenshots or sharing outside the circle.",
  "No spam, self-promotion or unsolicited DMs.",
] as const;

export function getPersonalThread(id: string) {
  return PERSONAL_THREADS.find((t) => t.id === id && t.id !== "inner-circle-promo");
}

export function getGroupThread(id: string) {
  return GROUP_THREADS.find((t) => t.id === id);
}

export function parseMessagesTab(pathname: string): MessagesTab {
  return pathname.startsWith("/circles") ? "group" : "personal";
}