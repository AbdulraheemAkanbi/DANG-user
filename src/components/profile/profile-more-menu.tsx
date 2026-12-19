"use client";

import * as React from "react";
import {
  BellOff,
  CircleSlash,
  Flag,
  Link2,
  MoreHorizontal,
  Share,
} from "lucide-react";

import { useMuteMemberMutation } from "@/app/(app)/home/api-requests/posts/actions";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { handleApiError } from "@/lib/api-error";
import type { ProfileRecord } from "@/lib/profile-data";
import { toast } from "sonner";

type ProfileMoreMenuProps = {
  profile: ProfileRecord;
  onBlock?: () => void;
  onReport?: () => void;
};

export const ProfileMoreMenu = React.memo(function ProfileMoreMenu({
  profile,
  onBlock,
  onReport,
}: ProfileMoreMenuProps) {
  const [open, setOpen] = React.useState(false);
  const muteMember = useMuteMemberMutation();
  const firstName = profile.name.split(" ")[0];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-full border border-neutral-border bg-neutral-white text-neutral-dark transition-colors hover:bg-neutral-surface"
          aria-label="More options"
        >
          <MoreHorizontal className="size-5" strokeWidth={1.75} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[240px] rounded-2xl border-neutral-border p-2 shadow-[0_8px_30px_rgba(26,26,26,0.12)]"
      >
        <MenuRow icon={Share} label="Share this profile" />
        <MenuRow icon={Link2} label="Copy link to profile" />
        <div className="mx-2 my-1 h-px bg-neutral-border" />
        <MenuRow
          icon={BellOff}
          label={`Mute ${firstName}`}
          onClick={() => {
            setOpen(false);
            muteMember.mutate(profile.id, {
              onSuccess: () =>
                toast.success(
                  `${firstName} muted. Her posts won't show in your feeds.`,
                ),
              onError: (error) =>
                handleApiError(error, {
                  fallback: "Could not mute this sister.",
                }),
            });
          }}
        />
        <MenuRow
          icon={CircleSlash}
          label={`Block ${firstName}`}
          danger
          onClick={() => {
            setOpen(false);
            onBlock?.();
          }}
        />
        <MenuRow
          icon={Flag}
          label={`Report ${firstName}`}
          danger
          onClick={() => {
            setOpen(false);
            onReport?.();
          }}
        />
      </PopoverContent>
    </Popover>
  );
});

function MenuRow({
  icon: Icon,
  label,
  danger,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  danger?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        danger
          ? "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-secondary-500 transition-colors hover:bg-secondary-50"
          : "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-black transition-colors hover:bg-neutral-surface"
      }
    >
      <Icon
        className={danger ? "size-[18px] text-secondary-500" : "size-[18px] text-neutral-dark"}
      />
      {label}
    </button>
  );
}