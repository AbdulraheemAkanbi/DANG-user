import type { AuthUser } from "@/types/auth";
import type { Sister } from "@/lib/dummy-data";
import { CURRENT_USER } from "@/lib/dummy-data";

export type ProfileViewer = {
  id?: string | null;
  handle?: string | null;
};

export function profileViewerFromSession(
  session: AuthUser | null | undefined,
): ProfileViewer | null {
  if (!session?.id) return null;
  return {
    id: session.id,
    handle: session.profile?.handle ?? null,
  };
}

function normalizeHandle(raw: string | null | undefined): string {
  return (raw ?? "").replace(/^@/, "").toLowerCase();
}

export function authorProfilePath(
  author: Sister,
  viewer?: ProfileViewer | null,
): string {
  const authorId = author.id?.trim();
  const slug = normalizeHandle(author.handle);

  const viewerId = viewer?.id?.trim();
  if (viewerId && authorId && authorId === viewerId) {
    return "/profile";
  }

  const viewerHandle = normalizeHandle(viewer?.handle);
  if (viewerHandle && slug && slug === viewerHandle) {
    return "/profile";
  }

  const selfSlug = normalizeHandle(CURRENT_USER.handle);
  if (author.id === "me" || (slug && slug === selfSlug)) {
    return "/profile";
  }

  return `/profile/${slug}`;
}