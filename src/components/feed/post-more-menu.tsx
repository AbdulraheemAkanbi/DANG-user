"use client";

import * as React from "react";
import {
  Ban,
  EyeOff,
  Flag,
  MoreHorizontal,
  Pin,
  Repeat2,
  Bookmark,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import {
  useHidePostMutation,
  useRepostMutation,
  useReportPostMutation,
  useSavePostMutation,
} from "@/app/(app)/home/api-requests/posts/actions";
import {
  usePinSpacePostMutation,
  useRemoveSpacePostMutation,
  useSpaceBlockMemberMutation,
} from "@/app/spaces/api-requests";
import { SpaceStatusConfirmModal } from "@/components/spaces/moderator/space-status-confirm-modal";
import { useAuthSession } from "@/app/signin/request";
import {
  useBlockUserMutation,
  useReportReasonsQuery,
} from "@/app/(app)/profile/api-requests/safety";
import { ProfileMemberActionModal } from "@/components/profile/profile-member-action-modal";
import type { ProfileMemberAction } from "@/components/profile/profile-member-action-modal";
import { PostReportModal } from "@/components/feed/post-report-modal";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { handleApiError } from "@/lib/api-error";
import type { FeedPost } from "@/lib/dummy-data";
import { postMemberAuthorId } from "@/lib/posts/post-author";
import { cn } from "@/lib/utils";

type PostMoreMenuProps = {
  post: FeedPost;
  /** Kept for callers that anchor menu actions to a post URL. */
  postHref?: string;
  spaceId?: string;
  /** Space feed: show moderator actions (pin, remove, space block). */
  spaceModerator?: boolean;
};

export function PostMoreMenu({
  post,
  spaceId,
  spaceModerator = false,
}: PostMoreMenuProps) {
  const [open, setOpen] = React.useState(false);
  const [saved, setSaved] = React.useState(post.isSaved ?? false);
  const [modal, setModal] = React.useState<
    "report" | "report-success" | "block" | "remove" | "space-block" | null
  >(null);

  React.useEffect(() => {
    setSaved(post.isSaved ?? false);
  }, [post.id, post.isSaved]);

  const savePost = useSavePostMutation();
  const hidePost = useHidePostMutation();
  const reportPost = useReportPostMutation();
  const repost = useRepostMutation();
  const blockUser = useBlockUserMutation();
  const pinPost = usePinSpacePostMutation(spaceId ?? "");
  const removePost = useRemoveSpacePostMutation(spaceId ?? "");
  const spaceBlock = useSpaceBlockMemberMutation(spaceId ?? "");
  const reportReasonsQuery = useReportReasonsQuery(modal === "report");
  const { data: session } = useAuthSession();

  const memberAuthorId = postMemberAuthorId(post);
  const authorFirst = post.author.name.split(" ")[0] || post.author.name;
  const isOwnPost = Boolean(
    session?.id && memberAuthorId && session.id === memberAuthorId,
  );
  const showReportPost = !isOwnPost;
  const showBlockAccount = !isOwnPost && Boolean(memberAuthorId);

  const run = React.useCallback((fn: () => void | Promise<void>) => {
    setOpen(false);
    void fn();
  }, []);

  const toggleSave = React.useCallback(() => {
    const next = !saved;
    setSaved(next);
    savePost.mutate(
      { postId: post.id, saved: next },
      {
        onSuccess: () => {
          toast.success(saved ? "Removed from saved" : "Saved for later");
        },
        onError: (error) => {
          setSaved(!next);
          handleApiError(error, { fallback: "Could not update save." });
        },
      },
    );
  }, [post.id, savePost, saved]);

  const doRepost = React.useCallback(() => {
    repost.mutate(
      { postId: post.id, spaceId },
      {
        onSuccess: () => toast.success("Reposted"),
        onError: (error) =>
          handleApiError(error, { fallback: "Could not repost." }),
      },
    );
  }, [post.id, repost, spaceId]);

  const authorSubject = React.useMemo(
    () => ({
      id: memberAuthorId ?? "",
      name: post.author.name,
      initials: post.author.initials,
      color: post.author.color,
      handle: post.author.handle,
    }),
    [memberAuthorId, post.author],
  );

  const onBlockConfirm = React.useCallback(() => {
    if (!memberAuthorId) return;
    blockUser.mutate(memberAuthorId, {
      onSuccess: () => {
        setModal(null);
        toast.success(`Blocked ${authorFirst}`);
      },
      onError: (error) =>
        handleApiError(error, { fallback: "Could not block account." }),
    });
  }, [authorFirst, blockUser, memberAuthorId]);

  const onReportConfirm = React.useCallback(
    (payload?: { reason: string; comment?: string }) => {
      if (!payload?.reason) return;
      reportPost.mutate(
        {
          postId: post.id,
          reason: payload.reason,
          comment: payload.comment,
        },
        {
          onSuccess: () => setModal("report-success"),
          onError: (error) =>
            handleApiError(error, { fallback: "Could not submit report." }),
        },
      );
    },
    [post.id, reportPost],
  );

  return (
  <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            data-no-card-nav
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-placeholder hover:bg-neutral-surface hover:text-neutral-dark"
            aria-label="More options"
            onClick={(e) => e.stopPropagation()}
          >
            <MoreHorizontal className="size-4" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={8}
          className="w-[240px] rounded-2xl border-neutral-border p-2 shadow-[0_8px_30px_rgba(26,26,26,0.12)]"
        >
          {spaceModerator && spaceId ? (
            <>
              <MenuRow
                icon={Pin}
                label="Pin Post"
                onClick={() =>
                  run(() =>
                    pinPost.mutate(post.id, {
                      onSuccess: () => toast.success("Post pinned"),
                      onError: (error) =>
                        handleApiError(error, {
                          fallback: "Could not pin post.",
                        }),
                    }),
                  )
                }
              />
              <MenuRow
                icon={Bookmark}
                label={saved ? "Remove from saved" : "Save for later"}
                onClick={() => run(toggleSave)}
              />
              <MenuRow
                icon={Trash2}
                label="Remove Post"
                onClick={() => run(() => setModal("remove"))}
              />
              {showBlockAccount ? (
                <MenuRow
                  icon={Ban}
                  label="Block Account"
                  danger
                  onClick={() => run(() => setModal("space-block"))}
                />
              ) : null}
            </>
          ) : (
            <>
              <MenuRow
                icon={Repeat2}
                label="Repost Post"
                onClick={() => run(doRepost)}
              />
              <MenuRow
                icon={Bookmark}
                label={saved ? "Remove from saved" : "Save for later"}
                onClick={() => run(toggleSave)}
              />
              {!isOwnPost ? (
                <MenuRow
                  icon={EyeOff}
                  label="Hide post"
                  onClick={() =>
                    run(() =>
                      hidePost.mutate(
                        { postId: post.id, hidden: false },
                        {
                          onSuccess: () =>
                            toast.success("Post hidden from your feed"),
                          onError: (error) =>
                            handleApiError(error, {
                              fallback: "Could not hide post.",
                            }),
                        },
                      ),
                    )
                  }
                />
              ) : null}
              {showReportPost || showBlockAccount ? (
                <>
                  <div className="mx-2 my-1 h-px bg-neutral-border" />
                  {showReportPost ? (
                    <MenuRow
                      icon={Flag}
                      label="Report Post"
                      danger
                      onClick={() => run(() => setModal("report"))}
                    />
                  ) : null}
                  {showBlockAccount ? (
                    <MenuRow
                      icon={Ban}
                      label="Block Account"
                      danger
                      onClick={() => run(() => setModal("block"))}
                    />
                  ) : null}
                </>
              ) : null}
            </>
          )}
        </PopoverContent>
      </Popover>

      <PostReportModal
        open={modal === "report" || modal === "report-success"}
        success={modal === "report-success"}
        onOpenChange={(v) => {
          if (!v) setModal(null);
        }}
        pending={reportPost.isPending}
        reportReasons={reportReasonsQuery.data}
        onSubmit={onReportConfirm}
      />

      <ProfileMemberActionModal
        subject={authorSubject}
        action={modal === "block" ? ("block" as ProfileMemberAction) : null}
        open={modal === "block"}
        onOpenChange={(v) => {
          if (!v) setModal(null);
        }}
        onConfirm={onBlockConfirm}
        pending={blockUser.isPending}
      />

      <SpaceStatusConfirmModal
        open={modal === "remove"}
        onOpenChange={(v) => !v && setModal(null)}
        variant="remove"
        pending={removePost.isPending}
        onConfirm={({ reason, memberMessage }) => {
          if (!reason || !spaceId) return;
          removePost.mutate(
            { postId: post.id, reason, memberMessage },
            {
              onSuccess: () => {
                setModal(null);
                toast.success("Post removed from space.");
              },
              onError: (error) =>
                handleApiError(error, { fallback: "Could not remove post." }),
            },
          );
        }}
      />

      <ProfileMemberActionModal
        subject={authorSubject}
        action={modal === "space-block" ? "block" : null}
        open={modal === "space-block"}
        onOpenChange={(v) => {
          if (!v) setModal(null);
        }}
        onConfirm={() => {
          if (!memberAuthorId || !spaceId) return;
          spaceBlock.mutate(memberAuthorId, {
            onSuccess: () => {
              setModal(null);
              toast.success(`Blocked ${authorFirst} from this space.`);
            },
            onError: (error) =>
              handleApiError(error, { fallback: "Could not block account." }),
          });
        }}
        pending={spaceBlock.isPending}
      />
    </>
  );
}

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
      className={cn(
        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-[500] transition-colors",
        danger
          ? "text-secondary-500 hover:bg-secondary-50"
          : "text-neutral-black hover:bg-neutral-surface",
      )}
    >
      <Icon
        className={cn(
          "size-[18px] shrink-0",
          danger ? "text-secondary-500" : "text-neutral-dark",
        )}
      />
      {label}
    </button>
  );
}