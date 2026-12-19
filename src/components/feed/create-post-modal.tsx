"use client";

import { PostComposerDialog } from "@/components/feed/post-composer-dialog";

type CreatePostModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CreatePostModal({ open, onOpenChange }: CreatePostModalProps) {
  return (
    <PostComposerDialog
      open={open}
      onOpenChange={onOpenChange}
      composer={{}}
    />
  );
}