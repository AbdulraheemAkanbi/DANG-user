"use client";

import * as React from "react";
import Link from "next/link";
import { ListTree } from "lucide-react";

import { CoursePrimaryAction } from "@/components/learning/course-progress-aside";
import type { CourseAsideVariant, CourseDetail, CourseModule } from "@/lib/learning-data";
import { courseDetailMobileActionBarInset } from "@/lib/layout-breakpoints";
import { cn } from "@/lib/utils";

export const CourseDetailMobileActionBar = React.memo(
  function CourseDetailMobileActionBar({
    course,
    modules,
    variant,
  }: {
    course: CourseDetail;
    modules: CourseModule[];
    variant: CourseAsideVariant;
  }) {
    const contentHref = `/learning/${course.id}?tab=content`;

    return (
      <div
        className={cn(
          "fixed bottom-2.5 z-30 hidden items-center gap-2 max-[520px]:bottom-[4.75rem] max-[700px]:flex",
          courseDetailMobileActionBarInset,
        )}
      >
        <CoursePrimaryAction
          course={course}
          modules={modules}
          variant={variant}
          className="h-12 min-w-0 flex-1 rounded-full text-sm font-bold"
        />
        <Link
          href={contentHref}
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white text-neutral-dark shadow-sm"
          aria-label="Course content"
        >
          <ListTree className="size-5" />
        </Link>
      </div>
    );
  },
);