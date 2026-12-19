"use client";

import * as React from "react";

import { PostComposerDialog } from "@/components/feed/post-composer-dialog";
import { audienceFromSpace } from "@/lib/post-audience";
import type { SpaceDetail } from "@/lib/spaces-data";

type SpaceCreatePostModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  space: SpaceDetail;
};

export const SpaceCreatePostModal = React.memo(function SpaceCreatePostModal({
  open,
  onOpenChange,
  space,
}: SpaceCreatePostModalProps) {
  const fixedAudience = React.useMemo(
    () => audienceFromSpace(space),
    [space],
  );

  return (
    <PostComposerDialog
      open={open}
      onOpenChange={onOpenChange}
      composer={{
        fixedAudience,
        allowAudiencePicker: false,
        showSpaceApprovalNotice: true,
        allowAnonymous: false,
      }}
    />
  );
});