"use client";

import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { CourseListItem } from "@/lib/learning-data";
import { courseDetailPath, lessonPath } from "@/lib/learning/normalize";
import { cn } from "@/lib/utils";

type CourseListRowProps = {
  course: CourseListItem;
  className?: string;
  /** When continuing, needs module list — falls back to course detail */
  continueLessonId?: string | null;
};

export function CourseListRow({
  course,
  className,
  continueLessonId,
}: CourseListRowProps) {
  const detailHref = courseDetailPath(course.id);
  const actionHref =
    course.enrolled && continueLessonId
      ? lessonPath(course.id, continueLessonId)
      : detailHref;

  return (
    <article
      className={cn(
        "dang-surface flex gap-4 bg-neutral-white p-3 sm:p-4",
        className
      )}
    >
      <Link
        href={detailHref}
        className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-[#C4B5A0] to-[#E8DDD0] sm:size-24"
      >
        {course.thumbnailUrl ? (
          <Image
            src={course.thumbnailUrl}
            alt=""
            fill
            className="object-cover"
            sizes="96px"
            unoptimized
          />
        ) : null}
      </Link>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase text-primary-500">
          {course.categoryLabel}
        </p>
        <Link
          href={detailHref}
          className="mt-0.5 block text-base font-bold text-neutral-black hover:underline"
        >
          {course.title}
        </Link>
        <p className="text-xs text-neutral-placeholder">{course.instructor}</p>
        <p className="mt-1 text-xs text-neutral-secondary">
          {course.lessonCount} lessons
          {course.students > 0 ? ` · ${course.students} students` : ""}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end justify-between gap-2">
        {course.priceLabel && !course.enrolled ? (
          <span className="text-sm font-bold text-neutral-black">
            {course.priceLabel}
          </span>
        ) : null}
        {course.enrolled && course.progress != null ? (
          <span className="text-xs font-medium text-primary-500">
            {course.progress}%
          </span>
        ) : null}
        <Button variant="brand" size="sm" className="h-9 rounded-full px-4" asChild>
          <Link href={actionHref}>
            {course.enrolled ? "Continue" : "View"}
          </Link>
        </Button>
      </div>
    </article>
  );
}