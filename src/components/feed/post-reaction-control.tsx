"use client";

import * as React from "react";

import {
  usePostReactionMutation,
  type PostReactionType,
} from "@/app/(app)/home/api-requests/posts/actions";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { handleApiError } from "@/lib/api-error";
import type { FeedPost } from "@/lib/dummy-data";

/** Root posts and replies both use `POST/DELETE /posts/{id}/reactions`. */
export type PostReactionTarget = Pick<
  FeedPost,
  "id" | "likes" | "myReaction"
>;
import {
  POST_REACTION_META,
  POST_REACTION_TYPES,
  reactionIcon,
  reactionLabel,
} from "@/lib/posts/reactions";
import { cn } from "@/lib/utils";

type PostReactionControlProps = {
  post: PostReactionTarget;
  countLabel: string;
  detail?: boolean;
  className?: string;
  /** When idle (no reaction selected); active state stays primary. */
  inactiveClassName?: string;
};

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(Math.max(0, n));
}

function reactionDelta(
  current: PostReactionType | null,
  target: PostReactionType,
): { myReaction: PostReactionType | null; likes: number } {
  if (current === target) {
    return { myReaction: null, likes: -1 };
  }
  if (current === null) {
    return { myReaction: target, likes: 1 };
  }
  return { myReaction: target, likes: 0 };
}

export function PostReactionControl({
  post,
  countLabel,
  detail = false,
  className,
  inactiveClassName = "text-neutral-placeholder",
}: PostReactionControlProps) {
  const [open, setOpen] = React.useState(false);
  const reaction = usePostReactionMutation(post.id);

  const [myReaction, setMyReaction] = React.useState<PostReactionType | null>(
    post.myReaction ?? null,
  );
  const [likes, setLikes] = React.useState(post.likes);

  React.useEffect(() => {
    setMyReaction(post.myReaction ?? null);
    setLikes(post.likes);
  }, [post.id, post.likes, post.myReaction]);

  const Icon = reactionIcon(myReaction);
  const active = Boolean(myReaction);

  const applyReaction = React.useCallback(
    (type: PostReactionType) => {
      const previousReaction = myReaction;
      const previousLikes = likes;
      const { myReaction: nextReaction, likes: likesDelta } = reactionDelta(
        myReaction,
        type,
      );

      setOpen(false);
      setMyReaction(nextReaction);
      setLikes((n) => Math.max(0, n + likesDelta));

      reaction.mutate(
        { target: type, current: previousReaction },
        {
          onError: (error) => {
            setMyReaction(previousReaction);
            setLikes(previousLikes);
            handleApiError(error, { fallback: "Could not update reaction." });
          },
        },
      );
    },
    [likes, myReaction, reaction],
  );

  const feedCountLabel = formatCount(likes);
  const displayLabel = detail
    ? active
      ? reactionLabel(myReaction)
      : "React"
    : feedCountLabel || countLabel;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-no-card-nav
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors hover:bg-neutral-surface hover:text-neutral-dark",
            active ? "text-primary-500" : inactiveClassName,
            className,
          )}
          aria-label={active ? reactionLabel(myReaction) : "Add reaction"}
        >
          <Icon className={cn("size-4", active && "fill-current")} />
          {displayLabel ? (
            <span className="text-xs font-medium">{displayLabel}</span>
          ) : null}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        className="flex w-auto gap-1 rounded-2xl border-neutral-border p-2 shadow-lg"
      >
        {POST_REACTION_TYPES.map((type) => {
          const meta = POST_REACTION_META[type];
          const TypeIcon = meta.icon;
          const selected = myReaction === type;
          return (
            <button
              key={type}
              type="button"
              title={meta.label}
              onClick={() => applyReaction(type)}
              className={cn(
                "flex size-10 flex-col items-center justify-center rounded-xl text-[10px] font-medium transition-colors",
                selected
                  ? "bg-primary-50 text-primary-600"
                  : "text-neutral-dark hover:bg-neutral-surface",
              )}
            >
              <TypeIcon className={cn("size-5", selected && "fill-current")} />
              <span className="mt-0.5">{meta.label}</span>
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}