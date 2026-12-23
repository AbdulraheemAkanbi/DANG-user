"use client";

import * as React from "react";
import {
  ChevronRight,
  Mic2,
  PencilLine,
  UserPlus,
  Users,
  Video,
} from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type SpaceModeratorAction =
  | "create-post"
  | "create-live"
  | "invite-moderators"
  | "invite-members";

type SpaceModeratorActionSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
  onAction: (action: SpaceModeratorAction) => void;
};

const ACTIONS: {
  id: SpaceModeratorAction;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "create-post",
    title: "Create Post",
    subtitle: "Share your thoughts, ideas or updates.",
    icon: PencilLine,
  },
  {
    id: "create-live",
    title: "Create Live Room",
    subtitle: "Start a voice conversation with members.",
    icon: Video,
  },
  {
    id: "invite-moderators",
    title: "Invite Moderators",
    subtitle: "Add members to help manage this space.",
    icon: Users,
  },
  {
    id: "invite-members",
    title: "Invite Members",
    subtitle: "Invite members to join this space.",
    icon: UserPlus,
  },
];

export function SpaceModeratorActionSheet({
  open,
  onOpenChange,
  trigger,
  onAction,
}: SpaceModeratorActionSheetProps) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        align="end"
        side="top"
        sideOffset={12}
        className="w-[min(100vw-2rem,320px)] rounded-2xl border-neutral-border p-2 shadow-xl"
      >
        <ul className="flex flex-col">
          {ACTIONS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-neutral-surface",
                )}
                onClick={() => {
                  onOpenChange(false);
                  onAction(item.id);
                }}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                  <item.icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-neutral-black">
                    {item.title}
                  </span>
                  <span className="block text-xs text-neutral-secondary">
                    {item.subtitle}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-neutral-placeholder" />
              </button>
            </li>
          ))}
        </ul>
        <p className="sr-only">
          <Mic2 /> Live rooms use speaker stage controls when you join.
        </p>
      </PopoverContent>
    </Popover>
  );
}