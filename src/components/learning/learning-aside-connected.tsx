"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { useCourseDetailQuery } from "@/app/(app)/learning/api-requests";
import { CourseProgressAside } from "@/components/learning/course-progress-aside";
import { asideVariantForCourse } from "@/lib/learning-data";

export function LearningAsideConnected() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const match = pathname.match(/^\/learning\/([^/]+)$/);
  const courseId = match?.[1];
  const detailQuery = useCourseDetailQuery(courseId ?? null);

  if (!courseId) return null;
  if (detailQuery.isPending || !detailQuery.data) return null;

  const { course, modules } = detailQuery.data;
  const variant = asideVariantForCourse(course, searchParams.get("aside"));

  return (
    <aside className="hidden h-full w-[372px] shrink-0 flex-col overflow-y-auto py-4 xl:flex">
      <CourseProgressAside
        course={course}
        modules={modules}
        variant={variant}
      />
    </aside>
  );
}