"use client";

import * as React from "react";

import { ShareSheet } from "@/components/share/share-sheet";

export type ShareSheetPayload = {
  title: string;
  sharePath: string;
  description?: string;
  sheetTitle?: string;
};

export function useShareSheet() {
  const [payload, setPayload] = React.useState<ShareSheetPayload | null>(null);

  const openShare = React.useCallback((next: ShareSheetPayload) => {
    setPayload(next);
  }, []);

  const closeShare = React.useCallback(() => {
    setPayload(null);
  }, []);

  const shareDialog =
    payload ? (
      <ShareSheet
        open={Boolean(payload)}
        onOpenChange={(open) => {
          if (!open) closeShare();
        }}
        title={payload.title}
        sharePath={payload.sharePath}
        description={payload.description}
        sheetTitle={payload.sheetTitle}
      />
    ) : null;

  return { openShare, shareDialog };
}

export function postSharePayload(
  post: { author: { name: string }; body: string },
  postHref: string,
): ShareSheetPayload {
  const snippet = post.body.trim().slice(0, 80);
  return {
    title: snippet
      ? `${post.author.name}: ${snippet}${post.body.length > 80 ? "…" : ""}`
      : `Post by ${post.author.name}`,
    sharePath: postHref,
    description: "Shared from Dang!",
    sheetTitle: "Share Post",
  };
}