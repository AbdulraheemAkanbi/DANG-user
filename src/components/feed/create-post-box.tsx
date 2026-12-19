"use client";

import * as React from "react";
import { BarChart3, Calendar, ImageIcon, Smile } from "lucide-react";

import { useAuthSession } from "@/app/signin/request";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { sessionMemberDisplay } from "@/lib/users/session-display";
import { cn } from "@/lib/utils";

type CreatePostBoxProps = {
  onOpenComposer?: () => void;
  className?: string;
};

export const CreatePostBox = React.memo(function CreatePostBox({
  onOpenComposer,
  className,
}: CreatePostBoxProps) {
  const { data: user, isPending } = useAuthSession();
  const display = sessionMemberDisplay(user);

  return (
    <div className={cn("px-4 py-4 sm:px-5", className)}>
      <div className="dang-surface bg-neutral-white p-4">
        <div className="flex gap-3">
          {isPending ? (
            <span className="size-10 shrink-0 animate-pulse rounded-full bg-neutral-surface" />
          ) : (
            <Avatar
              initials={display.initial}
              src={display.avatarUrl}
              size="md"
            />
          )}
          <button
            type="button"
            onClick={onOpenComposer}
            className="min-h-[44px] flex-1 rounded-xl px-1 py-2 text-left text-sm text-neutral-placeholder transition-colors hover:text-neutral-secondary"
          >
            What&apos;s on your mind, {display.firstName}?
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-neutral-border pt-3">
          <div className="flex items-center gap-0.5">
            <IconBtn label="Add media">
              <ImageIcon className="size-4" />
            </IconBtn>
            <IconBtn label="Add GIF">
              <span className="text-[10px] font-bold">GIF</span>
            </IconBtn>
            <IconBtn label="Add poll">
              <BarChart3 className="size-4" />
            </IconBtn>
            <IconBtn label="Add emoji">
              <Smile className="size-4" />
            </IconBtn>
            <IconBtn label="Add event" className="hidden sm:inline-flex">
              <Calendar className="size-4" />
            </IconBtn>
          </div>
          <Button
            variant="brand"
            size="sm"
            className="h-9 rounded-full px-5"
            onClick={onOpenComposer}
          >
            Post
          </Button>
        </div>
      </div>
    </div>
  );
});

function IconBtn({
  children,
  label,
  className,
}: {
  children: React.ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full text-primary-600 transition-colors hover:bg-primary-50",
        className
      )}
    >
      {children}
    </button>
  );
}