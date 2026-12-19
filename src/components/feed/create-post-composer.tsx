"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  AtSign,
  ChevronDown,
  Hash,
  ImageIcon,
  Info,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { useCreatePostMutation } from "@/app/(app)/home/api-requests/posts";
import { Button } from "@/components/ui/button";
import { useRequest } from "@/hooks/use-request";
import { handleApiError } from "@/lib/api-error";
import {
  isBackgroundPostPublishActive,
  publishPostInBackground,
} from "@/lib/posts/background-post-publish";
import { useQueryClient } from "@tanstack/react-query";
import {
  ALL_SISTERS_AUDIENCE,
  anonymousPrivacyNoticeMessage,
  audienceSpaceId,
  showAnonymousPrivacyNotice,
  POST_AUDIENCE_COMMUNITIES,
  SPACE_POST_APPROVAL_NOTICE,
  type PostAudience,
} from "@/lib/post-audience";
import {
  PostRichTextEditor,
  type PostRichTextEditorHandle,
} from "@/components/feed/post-rich-text-editor";
import {
  usePostMediaUpload,
  type PendingPostMedia,
} from "@/hooks/use-post-media-upload";
import { cn } from "@/lib/utils";

export type CreatePostComposerProps = {
  onClose: () => void;
  /** Locks posting target (e.g. space feed); hides audience picker. */
  fixedAudience?: PostAudience;
  allowAudiencePicker?: boolean;
  /** Space feed: always-on moderation notice (no anonymous flow). */
  showSpaceApprovalNotice?: boolean;
  allowAnonymous?: boolean;
};

export type CreatePostComposerHandle = {
  /** User-initiated dismiss (X, Escape). Returns false if stay open. */
  requestDismiss: () => boolean;
};

export const CreatePostComposer = React.forwardRef<
  CreatePostComposerHandle,
  CreatePostComposerProps
>(function CreatePostComposer(
  {
    onClose,
    fixedAudience,
    allowAudiencePicker = fixedAudience === undefined,
    showSpaceApprovalNotice = false,
    allowAnonymous = true,
  },
  ref,
) {
  const request = useRequest();
  const queryClient = useQueryClient();
  const createPost = useCreatePostMutation();
  const media = usePostMediaUpload();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const editorRef = React.useRef<PostRichTextEditorHandle>(null);

  const initialAudience = fixedAudience ?? ALL_SISTERS_AUDIENCE;

  const [charCount, setCharCount] = React.useState(0);
  const [anonymous, setAnonymous] = React.useState(false);
  const [audience, setAudience] = React.useState<PostAudience>(initialAudience);
  const [audienceOpen, setAudienceOpen] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (fixedAudience) setAudience(fixedAudience);
  }, [fixedAudience]);

  const hasAttachments = media.items.length > 0;
  const postingAnonymous = allowAnonymous && anonymous;
  const showPrivacyBanner =
    allowAnonymous && showAnonymousPrivacyNotice(anonymous);
  const submitLabel = postingAnonymous ? "Submit" : "Post";

  const successMessage = showSpaceApprovalNotice
    ? "Post submitted — it will appear after moderator approval."
    : postingAnonymous
      ? "Post submitted — it may need approval before it appears."
      : "Post shared with sisters.";

  const canSubmit =
    (charCount > 0 || hasAttachments)
    && charCount <= 1000
    && !createPost.isPending
    && !media.hasUploadErrors
    && !isBackgroundPostPublishActive();

  function clearComposerForm() {
    editorRef.current?.clear();
    setCharCount(0);
    setAnonymous(false);
    setAudience(initialAudience);
    setSubmitError(null);
  }

  async function handleSubmit() {
    if (!canSubmit) return;
    setSubmitError(null);
    const body = (editorRef.current?.getPlainBody() ?? "").trim();
    if (!body && !hasAttachments) {
      setSubmitError("Add text or attach media.");
      return;
    }

    const payload = {
      body: body || " ",
      contentType: "TEXT" as const,
      isAnonymous: postingAnonymous,
      spaceId: audienceSpaceId(audience),
    };

    if (hasAttachments && !media.allMediaReady) {
      const { resolveUploadIds, cleanup } = media.handoffForPublish();
      clearComposerForm();
      onClose();
      void publishPostInBackground({
        request,
        queryClient,
        payload,
        resolveUploadIds,
        successMessage,
        cleanup,
      });
      return;
    }

    try {
      await createPost.mutateAsync({
        ...payload,
        mediaUploadIds:
          media.uploadIds.length > 0 ? media.uploadIds : undefined,
      });
      toast.success(successMessage);
      clearComposerForm();
      media.reset();
      onClose();
    } catch (err) {
      handleApiError(err, {
        fallback: "Could not create post. Try again.",
        setError: setSubmitError,
      });
    }
  }

  function selectAudience(next: PostAudience) {
    setAudience(next);
    setAudienceOpen(false);
  }

  const discardAndClose = React.useCallback(() => {
    editorRef.current?.clear();
    setCharCount(0);
    setAnonymous(false);
    setAudience(initialAudience);
    setSubmitError(null);
    media.reset();
    onClose();
  }, [initialAudience, media, onClose]);

  const requestDismiss = React.useCallback((): boolean => {
    if (createPost.isPending || isBackgroundPostPublishActive()) return false;
    if (media.uploading) {
      const ok = window.confirm(
        "Uploads are still in progress. Cancel uploads and close?",
      );
      if (!ok) return false;
    }
    discardAndClose();
    return true;
  }, [createPost.isPending, discardAndClose, media.uploading]);

  React.useImperativeHandle(ref, () => ({ requestDismiss }), [requestDismiss]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-border px-5 py-4">
        <button
          type="button"
          onClick={() => {
            requestDismiss();
          }}
          className="inline-flex size-9 items-center justify-center rounded-full text-neutral-secondary hover:bg-neutral-surface"
          aria-label="Close"
        >
          <X className="size-5" strokeWidth={1.75} />
        </button>
        <Dialog.Title className="text-base font-semibold text-neutral-black">
          Create post
        </Dialog.Title>
        <Button
          type="button"
          variant="brand"
          size="sm"
          disabled={!canSubmit}
          className="h-9 min-w-[4.5rem] rounded-full px-5"
          onClick={() => void handleSubmit()}
        >
          {createPost.isPending ? "…" : submitLabel}
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
        {showSpaceApprovalNotice ? (
          <div className="mb-4 flex gap-2.5 rounded-xl border border-primary-100 bg-primary-50 px-3.5 py-3 text-sm leading-snug text-primary-900">
            <Info
              className="size-4 shrink-0 text-primary-600"
              strokeWidth={1.75}
            />
            <p>
              <span className="font-semibold">
                {SPACE_POST_APPROVAL_NOTICE.title}:
              </span>{" "}
              {SPACE_POST_APPROVAL_NOTICE.body}
            </p>
          </div>
        ) : null}
        {showPrivacyBanner ? (
          <div className="mb-4 flex gap-2.5 rounded-xl border border-primary-100 bg-primary-50 px-3.5 py-3 text-sm leading-snug text-primary-900">
            <Info className="size-4 shrink-0 text-primary-600" strokeWidth={1.75} />
            <p>{anonymousPrivacyNoticeMessage(audience)}</p>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium text-neutral-black">Posting in</span>
          {allowAudiencePicker ? (
            <button
              type="button"
              onClick={() => setAudienceOpen(true)}
              className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 font-semibold text-primary-700"
            >
              <span className="truncate">{audience.label}</span>
              <ChevronDown className="size-4 shrink-0 opacity-70" />
            </button>
          ) : (
            <span className="inline-flex max-w-full items-center rounded-lg bg-primary-50 px-3 py-1.5 font-semibold text-primary-700">
              <span className="truncate">{audience.label}</span>
            </span>
          )}
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-neutral-border">
          <PostRichTextEditor
            ref={editorRef}
            maxLength={1000}
            placeholder="What's on your mind, sister?"
            onLengthChange={setCharCount}
          />
          <div className="flex items-center justify-between border-t border-neutral-border px-3 py-2">
            <AttachmentRow
              onPickMedia={() => fileInputRef.current?.click()}
              media={media}
            />
            <span className="text-xs text-neutral-placeholder">
              {charCount}/1000
            </span>
          </div>
        </div>

        {media.items.length > 0 ? (
          <PostComposerMediaGrid
            items={media.items}
            onRemove={(localId) => media.removeItem(localId)}
          />
        ) : null}

        {media.error || submitError ? (
          <p className="mt-3 text-sm text-rose-600">
            {media.error ?? submitError}
          </p>
        ) : null}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime,video/webm"
          multiple
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            void media.addFiles(e.target.files);
            e.target.value = "";
          }}
        />

        {allowAnonymous ? (
          <div
            className={cn(
              "mt-5 flex items-center justify-between gap-4 rounded-xl border px-4 py-3.5",
              anonymous
                ? "border-primary-100 bg-primary-50/80"
                : "border-neutral-border",
            )}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-primary-700">
                Post anonymously
              </p>
              <p className="mt-0.5 text-xs text-neutral-secondary">
                Your identity will remain hidden from other sisters.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={anonymous}
              aria-label="Post anonymously"
              onClick={() => setAnonymous((prev) => !prev)}
              className={cn(
                "relative inline-flex h-7 w-12 shrink-0 rounded-full transition-colors",
                anonymous ? "bg-primary-500" : "bg-neutral-border",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 size-6 rounded-full bg-neutral-white shadow transition-transform",
                  anonymous ? "translate-x-[22px]" : "translate-x-1",
                )}
              />
            </button>
          </div>
        ) : null}
      </div>

      {allowAudiencePicker && audienceOpen ? (
        <ChooseAudienceSheet
          selected={audience}
          onSelect={selectAudience}
          onClose={() => setAudienceOpen(false)}
        />
      ) : null}
    </div>
  );
});

CreatePostComposer.displayName = "CreatePostComposer";

function PostComposerMediaGrid({
  items,
  onRemove,
}: {
  items: PendingPostMedia[];
  onRemove: (localId: string) => void;
}) {
  const count = items.length;

  return (
    <ul
      className={cn(
        "mt-3 grid gap-2",
        count === 1 && "grid-cols-1",
        count === 2 && "grid-cols-2",
        count >= 3 && "grid-cols-2 sm:grid-cols-4",
      )}
    >
      {items.map((item) => (
        <li key={item.localId} className="min-w-0">
          <p className="sr-only">{item.fileName}</p>
          <div
            className={cn(
              "relative w-full overflow-hidden rounded-xl border bg-neutral-surface",
              count === 1 ? "aspect-[16/9]" : "aspect-square",
              item.status === "error"
                ? "border-rose-300"
                : "border-neutral-border",
            )}
          >
            {item.kind === "video" ? (
              <video
                src={item.previewUrl}
                className="size-full object-cover"
                muted
                playsInline
                preload="metadata"
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={item.previewUrl}
                alt=""
                className="size-full object-cover"
              />
            )}

            {item.status === "uploading" ? (
              <div className="absolute inset-0 flex items-center justify-center bg-neutral-black/45">
                <Loader2
                  className="size-8 animate-spin text-white"
                  strokeWidth={2}
                  aria-hidden
                />
                <span className="sr-only">Uploading {item.fileName}</span>
              </div>
            ) : null}

            {item.status === "error" ? (
              <div className="absolute inset-x-0 bottom-0 bg-rose-600/90 px-2 py-1 text-center text-[10px] font-medium leading-tight text-white">
                {item.errorMessage ?? "Upload failed"}
              </div>
            ) : null}

            <button
              type="button"
              aria-label={
                item.status === "uploading"
                  ? `Cancel upload of ${item.fileName}`
                  : `Remove ${item.fileName}`
              }
              className="absolute right-1.5 top-1.5 inline-flex size-7 items-center justify-center rounded-full border border-neutral-border/80 bg-neutral-white/95 shadow-sm backdrop-blur-sm transition-colors hover:bg-neutral-white"
              onClick={() => onRemove(item.localId)}
            >
              <X className="size-4" strokeWidth={2} />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function AttachmentRow({
  onPickMedia,
  media,
}: {
  onPickMedia: () => void;
  media: ReturnType<typeof usePostMediaUpload>;
}) {
  const showSpinner =
    media.uploading && media.items.every((i) => i.status === "uploading");

  return (
    <div className="flex items-center gap-1">
      <ComposerIconBtn
        label="Add photos or videos"
        disabled={!media.canAddMore}
        onClick={onPickMedia}
      >
        {showSpinner ? (
          <Loader2 className="size-[18px] animate-spin" />
        ) : (
          <ImageIcon className="size-[18px]" strokeWidth={1.75} />
        )}
      </ComposerIconBtn>
      <ComposerIconBtn label="Mention" disabled>
        <AtSign className="size-[18px]" strokeWidth={1.75} />
      </ComposerIconBtn>
      <ComposerIconBtn label="Hashtag" disabled>
        <Hash className="size-[18px]" strokeWidth={1.75} />
      </ComposerIconBtn>
    </div>
  );
}

function ComposerIconBtn({
  children,
  label,
  disabled,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full border border-neutral-border text-neutral-secondary transition-colors hover:bg-neutral-surface",
        disabled && !onClick && "cursor-default opacity-50",
        disabled && onClick && "cursor-not-allowed opacity-50",
      )}
    >
      {children}
    </button>
  );
}

function ChooseAudienceSheet({
  selected,
  onSelect,
  onClose,
}: {
  selected: PostAudience;
  onSelect: (audience: PostAudience) => void;
  onClose: () => void;
}) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col rounded-2xl bg-neutral-white">
      <header className="flex items-center justify-between gap-3 border-b border-neutral-border px-5 py-4">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex size-9 items-center justify-center rounded-full text-neutral-secondary hover:bg-neutral-surface"
          aria-label="Back"
        >
          <X className="size-5" />
        </button>
        <p className="text-base font-semibold text-neutral-black">
          Choose audience
        </p>
        <span className="size-9" aria-hidden />
      </header>
      <ul className="flex-1 overflow-y-auto px-4 py-3">
        <li>
          <AudienceRow
            active={selected.kind === "all-sisters"}
            title="All Sisters"
            leading={
              <span className="flex size-10 items-center justify-center rounded-full bg-primary-100 text-lg">
                👯
              </span>
            }
            onClick={() => onSelect(ALL_SISTERS_AUDIENCE)}
          />
        </li>
        {POST_AUDIENCE_COMMUNITIES.length > 0 ? (
          <>
            <li className="px-1 pb-2 pt-4 text-xs font-semibold tracking-wide text-neutral-placeholder">
              MY COMMUNITIES
            </li>
            {POST_AUDIENCE_COMMUNITIES.map((community) => (
              <li key={community.id}>
                <AudienceRow
                  active={
                    selected.kind === "community"
                    && selected.id === community.id
                  }
                  title={community.label}
                  subtitle={community.meta}
                  leading={
                    <span
                      className={cn(
                        "block size-10 shrink-0 rounded-lg",
                        community.coverTone,
                      )}
                    />
                  }
                  onClick={() => onSelect(community)}
                />
              </li>
            ))}
          </>
        ) : null}
      </ul>
    </div>
  );
}

function AudienceRow({
  active,
  title,
  subtitle,
  leading,
  onClick,
}: {
  active: boolean;
  title: string;
  subtitle?: string;
  leading: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-neutral-surface"
    >
      {leading}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-neutral-black">
          {title}
        </span>
        {subtitle ? (
          <span className="mt-0.5 block text-xs text-neutral-secondary">
            {subtitle}
          </span>
        ) : null}
      </span>
      <span
        className={cn(
          "size-5 shrink-0 rounded-full border-2",
          active
            ? "border-primary-500 bg-primary-500 shadow-[inset_0_0_0_3px_white]"
            : "border-neutral-border",
        )}
        aria-hidden
      />
    </button>
  );
}