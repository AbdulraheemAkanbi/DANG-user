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

const GRID_THUMB_HEIGHT_PX = 140;

type CourseCardProps = {
  course: CourseListItem;
  hubTab?: LearningHubTab;
  className?: string;
};

export function CourseCard({
  course,
  hubTab = "discover",
  className,
}: CourseCardProps) {
  const href = courseDetailPath(course.id);
  const showProgress = courseShowsProgress(course, hubTab);
  const progress = courseProgressPercent(course);
  const amountLabel = courseListAmountLabel(course);

  return (
    <article
      className={cn(
        "dang-surface flex h-full flex-col bg-neutral-white p-3",
        className,
      )}
    >
      <Link href={href} className="block w-full shrink-0">
        <div
          className="relative w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#C4B5A0] via-[#D4C4B0] to-[#E8DDD0]"
          style={{ height: GRID_THUMB_HEIGHT_PX }}
        >
          {course.thumbnailUrl ? (
            <Image
              src={course.thumbnailUrl}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 33vw"
              unoptimized
            />
          ) : null}
        </div>
      </Link>

      <div className="mt-4 flex min-h-0 flex-1 flex-col">
        <Link href={href} className="min-h-0">
          <h2 className="line-clamp-2 text-base font-bold text-neutral-black">
            {course.title}
          </h2>
          <p className="mt-1 text-xs text-neutral-placeholder">
            {course.instructor}
          </p>
          <p className="mt-2 text-xs text-neutral-secondary">
            {course.lessonCount} Lessons · {course.duration}
          </p>
          {amountLabel ? (
            <p className="mt-2 text-sm font-bold text-neutral-black">
              {amountLabel}
            </p>
          ) : null}
        </Link>

        {showProgress ? (
          <div className="mt-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-neutral-surface">
              <div
                className="h-full rounded-full bg-primary-500 transition-[width]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1 text-[10px] font-medium text-neutral-placeholder">
              {progress}%
            </p>
          </div>
        ) : null}

        <div className="mt-auto pt-3">
          <Button
            variant="brand"
            size="sm"
            className="h-9 w-full rounded-full px-4"
            asChild
          >
            <Link href={href}>{courseActionLabel(course)}</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}