"use client";

import Image from "next/image";
import Link from "next/link";

import type { CourseListItem } from "@/lib/learning-data";
import { courseDetailPath } from "@/lib/learning/normalize";
import { cn } from "@/lib/utils";

type CourseCardProps = {
  course: CourseListItem;
  className?: string;
};

export function CourseCard({ course, className }: CourseCardProps) {
  const href = courseDetailPath(course.id);

  return (
    <article
      className={cn(
        "dang-surface overflow-hidden bg-neutral-white",
        className
      )}
    >
      <Link href={href} className="block">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#C4B5A0] via-[#D4C4B0] to-[#E8DDD0]">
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
        <div className="p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-primary-500">
            {course.categoryLabel}
          </p>
          <h2 className="mt-1 text-base font-bold text-neutral-black">
            {course.title}
          </h2>
          <p className="mt-1 text-xs text-neutral-placeholder">
            {course.instructor}
          </p>
          <p className="mt-2 text-xs text-neutral-secondary">
            {course.lessonCount} lessons · {course.duration}
          </p>
          <CourseCardFooter course={course} />
        </div>
      </Link>
    </article>
  );
}

function CourseCardFooter({ course }: { course: CourseListItem }) {
  if (course.enrolled && course.progress != null && course.progress > 0) {
    return (
      <div className="mt-3">
        <div className="h-1.5 overflow-hidden rounded-full bg-neutral-surface">
          <div
            className="h-full rounded-full bg-primary-500"
            style={{ width: `${course.progress}%` }}
          />
        </div>
        <p className="mt-1 text-[10px] text-neutral-placeholder">
          {course.progress}% complete
        </p>
      </div>
    );
  }
  if (course.priceLabel) {
    return (
      <p className="mt-3 text-sm font-bold text-neutral-black">
        {course.priceLabel}
      </p>
    );
  }
  return null;
}

// typo fix - I used motion底下的 - need fix to CourseCardFooter