"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";

import {
  CreatePostComposer,
  type CreatePostComposerHandle,
  type CreatePostComposerProps,
} from "@/components/feed/create-post-composer";
import { cn } from "@/lib/utils";

type PostComposerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  composer: Omit<CreatePostComposerProps, "onClose">;
};

export function PostComposerDialog({
  open,
  onOpenChange,
  composer,
}: PostComposerDialogProps) {
  const composerRef = React.useRef<CreatePostComposerHandle>(null);

  const handleClose = React.useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (next) {
        onOpenChange(true);
        return;
      }
      composerRef.current?.requestDismiss();
    },
    [onOpenChange],
  );

  const blockOutsideDismiss = React.useCallback((event: Event) => {
    event.preventDefault();
  }, []);

  const handleEscape = React.useCallback((event: KeyboardEvent) => {
    event.preventDefault();
    composerRef.current?.requestDismiss();
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={cn(
            "fixed left-1/2 top-1/2 z-50 flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-neutral-border bg-neutral-white shadow-xl outline-none",
            "max-h-[min(92vh,720px)]",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          )}
          onPointerDownOutside={blockOutsideDismiss}
          onInteractOutside={blockOutsideDismiss}
          onEscapeKeyDown={handleEscape}
        >
          <Dialog.Description className="sr-only">
            Compose a post for your sisters or communities.
          </Dialog.Description>
          <CreatePostComposer
            ref={composerRef}
            {...composer}
            onClose={handleClose}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}