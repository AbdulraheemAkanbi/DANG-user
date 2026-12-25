import type { LucideIcon } from "lucide-react";
import {
  CreditCard,
  Download,
  Globe,
  Lock,
  Mail,
  MapPin,
  Monitor,
  Phone,
  Shield,
  Trash2,
  UserX,
} from "lucide-react";

export type SettingsSection =
  | "profile"
  | "password"
  | "phone"
  | "email"
  | "language"
  | "preferences"
  | "two-factor"
  | "sessions"
  | "sisters-location"
  | "blocked"
  | "export"
  | "subscription"
  | "delete-account";

export type SettingsNavItem = {
  id: SettingsSection;
  label: string;
  icon: LucideIcon;
  hubSubtitle?: string;
  hubBadge?: { label: string; className: string };
};

export const SETTINGS_ACCOUNT_ITEMS: SettingsNavItem[] = [
  { id: "password", label: "Change Password", icon: Lock },
  {
    id: "phone",
    label: "Phone Number",
    icon: Phone,
    hubSubtitle: "+234 812 345 6789",
  },
  {
    id: "email",
    label: "Email Address",
    icon: Mail,
    hubSubtitle: "amy.j@email.com",
  },
  {
    id: "language",
    label: "Language",
    icon: Globe,
    hubSubtitle: "English (UK)",
  },
  {
    id: "preferences",
    label: "Privacy & messaging",
    icon: Shield,
    hubSubtitle: "Visibility, check-ins, DMs",
  },
  {
    id: "two-factor",
    label: "Two-Factor Auth",
    icon: Shield,
    hubBadge: {
      label: "Off",
      className: "bg-amber-50 text-amber-700",
    },
  },
];

export const SETTINGS_MEMBERSHIP_ITEMS: SettingsNavItem[] = [
  {
    id: "subscription",
    label: "Membership & billing",
    icon: CreditCard,
    hubSubtitle: "Plan, cards & receipts",
  },
];

export const SETTINGS_PRIVACY_ITEMS: SettingsNavItem[] = [
  {
    id: "sessions",
    label: "Active Sessions",
    icon: Monitor,
    hubSubtitle: "3 devices",
  },
  {
    id: "sisters-location",
    label: "Sisters Near You location",
    icon: MapPin,
    hubSubtitle: "Share approximate location",
  },
  { id: "blocked", label: "Blocked Accounts", icon: UserX },
  { id: "export", label: "Export My Data", icon: Download },
];

export const SETTINGS_DANGER_ITEMS: SettingsNavItem[] = [
  { id: "delete-account", label: "Delete Account", icon: Trash2 },
];

export const SETTINGS_NAV: {
  group: string;
  items: SettingsNavItem[];
}[] = [
  { group: "Account", items: SETTINGS_ACCOUNT_ITEMS },
  { group: "Membership", items: SETTINGS_MEMBERSHIP_ITEMS },
  { group: "Privacy & Security", items: SETTINGS_PRIVACY_ITEMS },
  { group: "Danger Zone", items: SETTINGS_DANGER_ITEMS },
];

const ALL_SECTIONS = new Set<SettingsSection>(
  SETTINGS_NAV.flatMap((g) => g.items.map((i) => i.id))
);

export function settingsSectionLabel(section: SettingsSection): string {
  for (const group of SETTINGS_NAV) {
    const item = group.items.find((i) => i.id === section);
    if (item) return item.label;
  }
  if (section === "profile") return "Edit profile";
  return "Settings";
}

export function parseSettingsSection(
  value: string | null
): SettingsSection | null {
  if (value === "profile") return "profile";
  if (!value) return null;
  if (value && ALL_SECTIONS.has(value as SettingsSection)) {
    return value as SettingsSection;
  }
  return null;
}

export type DeleteAccountStep = "reason" | "confirm";

export function parseDeleteStep(value: string | null): DeleteAccountStep {
  return value === "reason" ? "reason" : "confirm";
}

export const DELETE_REASONS = [
  "Bug or crash",
  "Inappropriate content",
  "Account issues",
  "Payment problems",
  "I have another account",
  "Other",
] as const;

export const SETTINGS_LANGUAGES = [
  "English (UK)",
  "English (US)",
  "Yorùbá",
  "Igbo",
  "Hausa",
  "Français",
  "Nigerian Pidgin",
  "Kiswahili",
] as const;

export const EXPORT_DATA_ROWS = [
  { id: "profile", label: "Profile & account info", hint: "Name, bio, interests, settings", size: "12 KB", defaultChecked: true },
  { id: "posts", label: "Posts & comments", hint: "Everything you've shared", size: "4.2 MB", defaultChecked: true },
  { id: "cards", label: "Business cards", hint: "Cards, links and archives", size: "86 KB", defaultChecked: true },
  { id: "events", label: "Events & RSVPs", hint: "Registrations and tickets", size: "140 KB", defaultChecked: true },
  { id: "messages", label: "Messages", hint: "Chats and attachments", size: "18 MB", defaultChecked: false },
] as const;