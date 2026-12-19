"use client";

import * as React from "react";
import { Check, ChevronRight } from "lucide-react";

import { ChallengesProgressBar } from "@/components/challenges/challenges-progress-bar";
import type { ChallengeTask } from "@/lib/challenges-data";
import { cn } from "@/lib/utils";

type ChallengeTaskCardProps = {
  task: ChallengeTask;
  className?: string;
};

export const ChallengeTaskCard = React.memo(function ChallengeTaskCard({
  task,
  className,
}: ChallengeTaskCardProps) {
  return (
    <article
      className={cn(
        "dang-surface flex gap-3 bg-neutral-white p-4 sm:gap-4 sm:p-5",
        className
      )}
    >
      <span
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-xl text-xl sm:size-14",
          task.iconBg
        )}
      >
        {task.icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-neutral-black sm:text-base">
              {task.title}
            </h3>
            <p
              className={cn(
                "mt-0.5 text-xs sm:text-sm",
                task.done ? "font-medium text-emerald-600" : "text-neutral-secondary"
              )}
            >
              {task.statusLabel}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="text-xs font-bold text-primary-600 sm:text-sm">
              +{task.points} points
            </span>
            {task.done ? (
              <span className="flex size-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <Check className="size-4" strokeWidth={2.5} />
              </span>
            ) : (
              <ChevronRight className="size-5 text-neutral-placeholder" />
            )}
          </div>
        </div>
        <ChallengesProgressBar
          value={task.progress}
          className="mt-3"
          variant={task.done ? "green" : task.progress > 0 ? "purple" : "green"}
        />
      </div>
    </article>
  );
});