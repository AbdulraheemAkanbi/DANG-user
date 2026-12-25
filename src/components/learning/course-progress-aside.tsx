"use client";

import * as React from "react";
import {
  Clock,
  FolderOpen,
  MonitorPlay,
  Trophy,
  Users,
} from "lucide-react";

import Link from "next/link";

import { useLearningUi } from "@/components/learning/learning-context";
import { Button } from "@/components/ui/button";
import type { CourseAsideVariant, CourseDetail, CourseModule } from "@/lib/learning-data";
import { firstLessonId } from "@/lib/learning-data";
import { lessonPath } from "@/lib/learning/normalize";
import { cn } from "@/lib/utils";

type CourseProgressAsideProps = {
  course: CourseDetail;
  modules: CourseModule[];
  variant: CourseAsideVariant;
  className?: string;
  /** Hide CTA when the mobile floating bar shows the same action */
  hidePrimaryAction?: boolean;
};

export function CoursePrimaryAction({
  course,
  modules,
  variant,
  className,
}: {
  course: CourseDetail;
  modules: CourseModule[];
  variant: CourseAsideVariant;
  className?: string;
}) {
  const { openEnroll, openComplete } = useLearningUi();
  const continueLessonId = firstLessonId(modules);

  if (variant === "overview") {
    return (
      <Button
        type="button"
        variant="brand"
        className={cn("h-11 w-full rounded-full font-bold", className)}
        onClick={openEnroll}
      >
        Enroll into course
      </Button>
    );
  }

  if (variant === "progress" && continueLessonId) {
    return (
      <Button
        variant="brand"
        className={cn("h-11 w-full rounded-full font-bold", className)}
        asChild
      >
        <Link href={lessonPath(course.id, continueLessonId)}>
          Continue Learning
        </Link>
      </Button>
    );
  }

  if (variant === "complete") {
    return (
      <Button
        type="button"
        variant="brand"
        className={cn("h-11 w-full rounded-full font-bold", className)}
        onClick={openComplete}
      >
        View Certificate
      </Button>
    );
  }

  return null;
}

export function CourseProgressAside({
  course,
  modules,
  variant,
  className,
  hidePrimaryAction = false,
}: CourseProgressAsideProps) {
  const progress = course.progress ?? 0;
  const completedLessons =
    variant === "complete"
      ? course.lessonCount
      : Math.round((progress / 100) * course.lessonCount);

  return (
    <section
      className={cn(
        "dang-surface w-full bg-neutral-white p-4 sm:p-5",
        className
      )}
    >
      {variant === "overview" ? (
        <>
          <h2 className="text-sm font-bold text-neutral-black">
            Course Overview
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-neutral-dark">
            <OverviewRow icon={FolderOpen} label={`${course.modules} Modules`} />
            <OverviewRow
              icon={MonitorPlay}
              label={`${course.lessonCount} lessons`}
            />
            <OverviewRow icon={Clock} label={`${course.studyTime} study time`} />
            {course.students > 0 ? (
              <OverviewRow icon={Users} label={`${course.students} students`} />
            ) : null}
          </ul>
          {course.pricing !== "free" && course.price > 0 ? (
            <>
              <p className="mt-5 text-lg font-bold text-neutral-black">
                ₦{course.price.toLocaleString("en-NG")}
              </p>
              <p className="text-xs text-neutral-placeholder">One-time payment</p>
            </>
          ) : (
            <p className="mt-5 text-lg font-bold text-neutral-black">Free</p>
          )}
          {!hidePrimaryAction ? (
            <CoursePrimaryAction
              course={course}
              modules={modules}
              variant={variant}
              className="mt-4"
            />
          ) : null}
        </>
      ) : null}

      {variant === "progress" ? (
        <>
          <h2 className="text-sm font-bold text-neutral-black">
            Course Progress
          </h2>
          <p className="mt-2 text-xs text-neutral-secondary">
            {completedLessons} of {course.lessonCount} lessons complete
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-surface">
            <div
              className="h-full rounded-full bg-primary-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1 text-right text-xs font-medium text-neutral-placeholder">
            {progress}%
          </p>
          {!hidePrimaryAction ? (
            <CoursePrimaryAction
              course={course}
              modules={modules}
              variant={variant}
              className="mt-4"
            />
          ) : null}
        </>
      ) : null}

      {variant === "complete" ? (
        <>
          <div className="flex items-center gap-2 text-sm font-bold text-neutral-black">
            <Trophy className="size-5 text-primary-500" />
            Course Complete!
          </div>
          <p className="mt-2 text-xs text-neutral-secondary">
            {course.lessonCount} of {course.lessonCount} lessons complete
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-surface">
            <div className="h-full w-full rounded-full bg-primary-500" />
          </div>
          <p className="mt-1 text-right text-xs font-medium text-neutral-placeholder">
            100%
          </p>
          {!hidePrimaryAction ? (
            <CoursePrimaryAction
              course={course}
              modules={modules}
              variant={variant}
              className="mt-4"
            />
          ) : null}
        </>
      ) : null}
    </section>
  );
}

function OverviewRow({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <li className="flex items-center gap-3">
      <Icon className="size-4 text-neutral-placeholder" />
      {label}
    </li>
  );
}