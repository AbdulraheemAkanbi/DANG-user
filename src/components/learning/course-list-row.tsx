"use client";

import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { LearningHubTab } from "@/lib/learning/types";
import type { CourseListItem } from "@/lib/learning-data";
import { courseDetailPath } from "@/lib/learning/normalize";
import {
  courseActionLabel,
  courseListAmountLabel,
  courseProgressPercent,
  courseShowsProgress,
} from "@/lib/learning/course-list-ui";
import { cn } from "@/lib/utils";

const LIST_THUMB_W = 112;
const LIST_THUMB_H = 123;

type CourseListRowProps = {
  course: CourseListItem;
  hubTab?: LearningHubTab;
  className?: string;
};

export function CourseListRow({
  course,
  hubTab = "discover",
  className,
}: CourseListRowProps) {
  const href = courseDetailPath(course.id);
  const showProgress = courseShowsProgress(course, hubTab);
  const progress = courseProgressPercent(course);
  const amountLabel = courseListAmountLabel(course);

  return (
    <article
      className={cn(
        "dang-surface flex gap-4 bg-neutral-white p-3 sm:items-center",
        className,
      )}
    >
      <Link
        href={href}
        className="relative shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-[#C4B5A0] to-[#E8DDD0]"
        style={{ width: LIST_THUMB_W, height: LIST_THUMB_H }}
      >
        {course.thumbnailUrl ? (
          <Image
            src={course.thumbnailUrl}
            alt=""
            fill
            className="object-cover"
            sizes="112px"
            unoptimized
          />
        ) : null}
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          href={href}
          className="block text-base font-bold text-neutral-black hover:underline"
        >
          {course.title}
        </Link>
        <p className="text-xs text-neutral-placeholder">{course.instructor}</p>
        <p className="mt-1 text-xs text-neutral-secondary">
          {course.lessonCount} Lessons · {course.duration}
        </p>
        {amountLabel ? (
          <p className="mt-2 text-sm font-bold text-neutral-black">
            {amountLabel}
          </p>
        ) : null}
        {showProgress ? (
          <div className="mt-3 max-w-md">
            <div className="h-1.5 overflow-hidden rounded-full bg-neutral-surface">
              <div
                className="h-full rounded-full bg-primary-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1 text-[10px] font-medium text-neutral-placeholder">
              {progress}%
            </p>
          </div>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-col items-end justify-between gap-2 self-stretch sm:self-center">
        <Button
          variant="brand"
          size="sm"
          className="mt-auto h-9 rounded-full px-4"
          asChild
        >
          <Link href={href}>{courseActionLabel(course)}</Link>
        </Button>
      </div>
    </article>
  );
}