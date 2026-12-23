"use client";

import * as React from "react";
import Link from "next/link";
import { MoreHorizontal, UserCog } from "lucide-react";
import { toast } from "sonner";

import { useSpaceMemberRoleMutation } from "@/app/spaces/api-requests";
import { useAuthSession } from "@/app/signin/request";
import { SpaceMemberPickerModal } from "@/components/spaces/moderator/space-member-picker-modal";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { handleApiError } from "@/lib/api-error";
import {
  authorProfilePath,
  profileViewerFromSession,
} from "@/lib/profile-routes";
import type { SpaceDetail, SpaceMember } from "@/lib/spaces-data";
import { cn } from "@/lib/utils";

type SpaceManageModeratorsModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  space: SpaceDetail;
};

export function SpaceManageModeratorsModal({
  open,
  onOpenChange,
  space,
}: SpaceManageModeratorsModalProps) {
  const spaceId = space.spaceId ?? space.id;
  const roleMutation = useSpaceMemberRoleMutation(spaceId);
  const { data: session } = useAuthSession();
  const [inviteOpen, setInviteOpen] = React.useState(false);

  const moderators = space.moderators ?? [];
  const moderatorIds = React.useMemo(
    () => moderators.map((m) => m.id),
    [moderators],
  );

  const demote = async (member: SpaceMember) => {
    try {
      await roleMutation.mutateAsync({
        memberId: member.id,
        role: "MEMBER",
      });
      toast.success(`${member.name} is no longer a moderator.`);
    } catch (err) {
      handleApiError(err, {
        fallback:
          "Could not remove moderator role. Space moderators may only promote members.",
      });
    }
  };

  return (
    <>
      <Modal
        open={open}
        onOpenChange={onOpenChange}
        title="Moderators"
        size="md"
        className="max-w-lg"
      >
        <div className="mb-4 flex justify-end">
          <Button
            type="button"
            variant="brand"
            size="sm"
            className="rounded-full"
            onClick={() => setInviteOpen(true)}
          >
            + Invite Moderator
          </Button>
        </div>
        <ul className="divide-y divide-neutral-border">
          {moderators.length === 0 ? (
            <li className="py-8 text-center text-sm text-neutral-secondary">
              No moderators listed yet.
            </li>
          ) : (
            moderators.map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-3">
                <Avatar
                  initials={m.initials}
                  color={m.color}
                  src={m.avatarUrl}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{m.name}</p>
                  <p className="truncate text-xs text-neutral-placeholder">
                    {m.handle}
                  </p>
                </div>
                <ModeratorRowMenu
                  member={m}
                  isYou={Boolean(session?.id && session.id === m.id)}
                  onRemove={() => void demote(m)}
                />
              </li>
            ))
          )}
        </ul>
      </Modal>

      <SpaceMemberPickerModal
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        title="Invite a moderator"
        description="Add trusted members to help manage this space."
        mode="invite-row"
        confirmLabel="Invite"
        dataSource={{
          kind: "space-members",
          spaceId,
          role: "MEMBER",
        }}
        excludeIds={moderatorIds}
        pending={roleMutation.isPending}
        onInviteOne={async (userId) => {
          try {
            await roleMutation.mutateAsync({
              memberId: userId,
              role: "MODERATOR",
            });
            toast.success("Member is now a moderator.");
            setInviteOpen(false);
          } catch (err) {
            handleApiError(err, { fallback: "Could not invite moderator." });
          }
        }}
        onConfirm={() => {}}
      />
    </>
  );
}

function ModeratorRowMenu({
  member,
  isYou,
  onRemove,
}: {
  member: SpaceMember;
  isYou: boolean;
  onRemove: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const { data: session } = useAuthSession();
  const viewer = profileViewerFromSession(session);
  const profileHref = authorProfilePath(
    {
      id: member.id,
      name: member.name,
      handle: member.handle,
      role: "",
      location: "",
      initials: member.initials,
      color: member.color,
    },
    viewer,
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex size-8 items-center justify-center rounded-full text-neutral-placeholder hover:bg-neutral-surface"
          aria-label="Moderator options"
        >
          <MoreHorizontal className="size-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-52 rounded-2xl p-2">
        <Link
          href={profileHref}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-neutral-surface"
          onClick={() => setOpen(false)}
        >
          <UserCog className="size-4" />
          View Profile
        </Link>
        {!isYou ? (
          <button
            type="button"
            className={cn(
              "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-secondary-500 hover:bg-secondary-50",
            )}
            onClick={() => {
              setOpen(false);
              onRemove();
            }}
          >
            Remove as Moderator
          </button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}