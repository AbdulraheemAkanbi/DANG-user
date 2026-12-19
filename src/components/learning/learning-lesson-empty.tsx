"use client";

import { Cloud, FileText, PlayCircle } from "lucide-react";

import { cn } from "@/lib/utils";

export function LessonVideoEmpty({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex aspect-video w-full flex-col items-center justify-center rounded-2xl border border-neutral-border bg-neutral-white",
        className,
      )}
    >
      <PlayCircle
        className="size-12 text-neutral-placeholder"
        strokeWidth={1.25}
      />
      <p className="mt-3 text-sm font-medium text-neutral-secondary">
        No video content available
      </p>
    </div>
  );
}

export function LessonWrittenEmpty({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "dang-surface flex flex-col items-center justify-center bg-neutral-white px-6 py-14 text-center",
        className,
      )}
    >
      <CloudIllustration />
      <p className="mt-6 text-base font-bold text-neutral-black">
        No written content for this lesson
      </p>
      <p className="mt-2 max-w-sm text-sm text-neutral-secondary">
        This lesson is available as a video. Continue watching to complete the
        lesson.
      </p>
    </div>
  );
}

export function LessonResourcesEmpty({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "dang-surface flex flex-col items-center justify-center bg-neutral-white px-6 py-14 text-center",
        className,
      )}
    >
      <div className="flex size-14 items-center justify-center rounded-full bg-primary-50">
        <FileText className="size-7 text-primary-500" strokeWidth={1.5} />
      </div>
      <p className="mt-5 text-base font-bold text-neutral-black">
        No resources yet
      </p>
      <p className="mt-2 max-w-sm text-sm text-neutral-secondary">
        Downloadable files for this lesson will appear here when they are added.
      </p>
    </div>
  );
}

export function CourseResourcesEmpty({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "dang-surface flex flex-col items-center justify-center bg-neutral-white px-6 py-16 text-center",
        className,
      )}
    >
      <CloudIllustration />
      <p className="mt-6 text-base font-bold text-neutral-black">
        No course materials yet
      </p>
      <p className="mt-2 max-w-md text-sm text-neutral-secondary">
        Resources from modules and lessons will be listed here when available.
      </p>
    </div>
  );
}

function CloudIllustration() {
  return (
    <div className="relative mx-auto flex size-20 items-center justify-center">
      <Cloud
        className="size-16 text-neutral-border"
        strokeWidth={1.25}
        fill="currentColor"
      />
      <span className="absolute text-lg font-bold text-neutral-placeholder">
        o
      </span>
    </div>
  );
}