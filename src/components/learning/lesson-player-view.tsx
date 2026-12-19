"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, CloudDownload } from "lucide-react";

import {
  useCompleteLessonMutation,
  useCourseDetailQuery,
  useLessonDetailQuery,
  useSaveLessonPositionMutation,
} from "@/app/(app)/learning/api-requests";
import { CourseModuleAccordion } from "@/components/learning/course-module-accordion";
import { CourseProgressAside } from "@/components/learning/course-progress-aside";
import {
  LessonResourcesEmpty,
  LessonVideoEmpty,
  LessonWrittenEmpty,
} from "@/components/learning/learning-lesson-empty";
import { useLearningUi } from "@/components/learning/learning-context";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api-error";
import { asideVariantForCourse, lessonNeighbors } from "@/lib/learning-data";
import { courseDetailPath, lessonPath } from "@/lib/learning/normalize";
import { cn } from "@/lib/utils";
import { BookOpen } from "lucide-react";

type LessonPlayerViewProps = {
  courseId: string;
  lessonId: string;
};

const LESSON_TABS = ["content", "resources"] as const;
type LessonTab = (typeof LESSON_TABS)[number];

export function LessonPlayerView({ courseId, lessonId }: LessonPlayerViewProps) {
  const [tab, setTab] = React.useState<LessonTab>("content");
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const { openComplete } = useLearningUi();

  const courseQuery = useCourseDetailQuery(courseId);
  const lessonQuery = useLessonDetailQuery(lessonId);
  const savePosition = useSaveLessonPositionMutation(lessonId);

  const bundle = courseQuery.data;
  const lesson = lessonQuery.data;
  const enrollmentId =
    lesson?.enrollmentId
    ?? bundle?.enrollmentId
    ?? bundle?.course.enrollmentId
    ?? null;

  const completeLesson = useCompleteLessonMutation(
    enrollmentId ?? "",
    lessonId,
    courseId,
  );

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video || !lesson?.videoUrl) return;

    const onPause = () => {
      const pos = Math.floor(video.currentTime);
      if (pos > 0) savePosition.mutate(pos);
    };

    video.addEventListener("pause", onPause);
    return () => video.removeEventListener("pause", onPause);
  }, [lesson?.videoUrl, savePosition]);

  if (courseQuery.isPending || lessonQuery.isPending) {
    return (
      <div className="min-h-full animate-pulse bg-neutral-background p-6">
        <div className="aspect-video rounded-2xl bg-neutral-surface" />
      </div>
    );
  }

  if (courseQuery.isError || lessonQuery.isError || !bundle || !lesson) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Lesson unavailable"
        description={getApiErrorMessage(
          lessonQuery.error ?? courseQuery.error,
          "You may need to enroll before accessing this lesson.",
        )}
        actions={
          <Button variant="brand" className="rounded-full" asChild>
            <Link href={courseDetailPath(courseId)}>Back to course</Link>
          </Button>
        }
      />
    );
  }

  const { course, modules } = bundle;
  const { prev, next } = lessonNeighbors(modules, lessonId);
  const progress = course.progress ?? 0;
  const asideVariant = asideVariantForCourse(course);
  const handleComplete = () => {
    if (!enrollmentId) return;
    completeLesson.mutate(undefined, {
      onSuccess: async () => {
        const { data } = await courseQuery.refetch();
        const updatedProgress = data?.course.progress ?? 0;
        if (updatedProgress >= 100) {
          openComplete();
        }
      },
    });
  };

  return (
    <div className="flex min-h-full w-full flex-col bg-neutral-background md:flex-row">
      <div className="flex w-full shrink-0 border-r border-neutral-border bg-neutral-white md:w-[280px] md:flex-col lg:w-[300px] xl:w-[320px]">
        <div className="flex h-full w-full flex-col overflow-y-auto p-4">
          <Link
            href={courseDetailPath(courseId)}
            className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-neutral-dark hover:text-primary-500"
          >
            <ArrowLeft className="size-4" />
            Back
          </Link>
          <p className="text-sm font-bold text-neutral-black">{course.title}</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-neutral-surface">
            <div
              className="h-full rounded-full bg-primary-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-neutral-placeholder">
            {progress}% complete
          </p>
          <div className="mt-4 flex-1 overflow-y-auto">
            <CourseModuleAccordion
              modules={modules}
              courseSlug={courseId}
              lessonLinkBase={`/learning/${courseId}/lessons`}
            />
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col lg:flex-row">
      <div className="min-w-0 flex-1 px-0 pb-8 lg:px-6 lg:pt-4">
        <Link
          href={courseDetailPath(courseId)}
          className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-primary-500 lg:hidden"
        >
          ← Back to course
        </Link>

        {lesson.videoUrl ? (
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black lg:mt-0">
            <video
              ref={videoRef}
              src={lesson.videoUrl}
              controls
              className="absolute inset-0 size-full object-contain"
              poster={course.thumbnailUrl ?? undefined}
            >
              <track kind="captions" />
            </video>
          </div>
        ) : (
          <LessonVideoEmpty className="lg:mt-0" />
        )}

        <div className="mt-4 flex w-full items-center gap-2 px-4 lg:px-0">
          <div className="flex flex-wrap items-center gap-2">
            {prev ? (
              <Button variant="outline" className="rounded-full" asChild>
                <Link href={lessonPath(courseId, prev)}>Previous</Link>
              </Button>
            ) : null}
            {next ? (
              <Button variant="brand" className="rounded-full" asChild>
                <Link href={lessonPath(courseId, next)}>Next</Link>
              </Button>
            ) : null}
          </div>
          <Button
            type="button"
            className="ml-auto h-10 shrink-0 rounded-full bg-neutral-black px-5 text-sm font-bold text-white hover:bg-neutral-black/90 disabled:opacity-50"
            disabled={
              !enrollmentId || completeLesson.isPending || lesson.completed
            }
            onClick={handleComplete}
          >
            {lesson.completed ? "Completed" : "Mark as completed"}
          </Button>
        </div>

        <aside className="border-t border-neutral-border bg-neutral-background px-4 py-4 lg:hidden">
          <CourseProgressAside
            course={course}
            modules={modules}
            variant={asideVariant}
          />
        </aside>

        <div className="mt-4 flex gap-6 border-b border-neutral-border px-4 lg:px-0">
          {LESSON_TABS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "relative pb-3 text-sm capitalize transition-colors",
                tab === id
                  ? "font-bold text-neutral-black"
                  : "text-neutral-placeholder"
              )}
            >
              {id}
              {tab === id ? (
                <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-primary-500" />
              ) : null}
            </button>
          ))}
        </div>

        {tab === "content" ? (
          lesson.content ? (
            <article className="dang-surface mx-4 mt-4 bg-neutral-white p-5 text-sm leading-relaxed text-neutral-dark lg:mx-0">
              <h2 className="mb-4 text-lg font-bold text-neutral-black">
                {lesson.title}
              </h2>
              {looksLikeHtml(lesson.content) ? (
                <div
                  className="prose prose-sm max-w-none text-neutral-dark"
                  dangerouslySetInnerHTML={{ __html: lesson.content }}
                />
              ) : (
                <p className="whitespace-pre-wrap">{lesson.content}</p>
              )}
            </article>
          ) : (
            <LessonWrittenEmpty className="mx-4 mt-4 lg:mx-0" />
          )
        ) : lesson.resources.length === 0 ? (
          <LessonResourcesEmpty className="mx-4 mt-4 lg:mx-0" />
        ) : (
          <ul className="mx-4 mt-4 space-y-2 lg:mx-0">
            {lesson.resources.map((file) => (
              <li
                key={file.id}
                className="dang-surface flex items-center justify-between bg-neutral-white px-4 py-3"
              >
                <span className="text-sm">{file.title}</span>
                {file.fileUrl ? (
                  <a href={file.fileUrl} target="_blank" rel="noopener noreferrer">
                    <CloudDownload className="size-4 text-neutral-placeholder" />
                  </a>
                ) : (
                  <CloudDownload className="size-4 text-neutral-border" />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside className="hidden w-[300px] shrink-0 flex-col border-l border-neutral-border bg-neutral-background p-4 lg:sticky lg:top-0 lg:flex lg:h-[calc(100dvh-0px)] lg:overflow-y-auto xl:w-[320px]">
        <CourseProgressAside
          course={course}
          modules={modules}
          variant={asideVariant}
        />
      </aside>
      </div>
    </div>
  );
}

function looksLikeHtml(text: string): boolean {
  return /<[a-z][\s\S]*>/i.test(text);
}