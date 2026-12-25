"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, CloudDownload, Loader2 } from "lucide-react";

import {
  useCompleteLessonMutation,
  useCourseDetailQuery,
  useLessonDetailQuery,
  usePrefetchAdjacentLessons,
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

const LESSON_TAB_ITEMS = [
  { id: "curriculum" as const, label: "Curriculum" },
  { id: "content" as const, label: "Content" },
  { id: "resources" as const, label: "Resources" },
];
type LessonTab = (typeof LESSON_TAB_ITEMS)[number]["id"];

export function LessonPlayerView({ courseId, lessonId }: LessonPlayerViewProps) {
  const [tab, setTab] = React.useState<LessonTab>("curriculum");
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const { openComplete } = useLearningUi();

  const courseQuery = useCourseDetailQuery(courseId);
  const lessonQuery = useLessonDetailQuery(lessonId);
  const savePosition = useSaveLessonPositionMutation(lessonId);

  const bundle = courseQuery.data;
  const lesson = lessonQuery.data;
  usePrefetchAdjacentLessons(bundle?.modules, lessonId);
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
    const mq = window.matchMedia("(min-width: 1024px)");
    const syncTab = () => {
      if (mq.matches) setTab((t) => (t === "curriculum" ? "content" : t));
    };
    syncTab();
    mq.addEventListener("change", syncTab);
    return () => mq.removeEventListener("change", syncTab);
  }, []);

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

  const courseInitial = courseQuery.isPending && !bundle;
  const lessonInitial = lessonQuery.isPending && !lesson;

  if (courseInitial || lessonInitial) {
    return (
      <div className="min-h-full animate-pulse bg-neutral-background p-6">
        <div className="aspect-video rounded-2xl bg-neutral-surface" />
      </div>
    );
  }

  if (courseQuery.isError || !bundle) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Lesson unavailable"
        description={getApiErrorMessage(
          courseQuery.error,
          "This course may have been removed or you may not have access.",
        )}
        actions={
          <Button variant="brand" className="rounded-full" asChild>
            <Link href="/learning">Back to Learning Hub</Link>
          </Button>
        }
      />
    );
  }

  if ((lessonQuery.isError && !lesson) || !lesson) {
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
  const lessonSyncing = lesson.id !== lessonId;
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
    <div className="flex min-h-full w-full flex-col bg-neutral-background lg:flex-row">
      <aside className="hidden w-[300px] shrink-0 border-r border-neutral-border bg-neutral-white lg:flex lg:flex-col xl:w-[320px]">
        <div className="flex h-full w-full flex-col overflow-y-auto p-4">
          <Link
            href={courseDetailPath(courseId)}
            className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-neutral-dark hover:text-primary-500"
          >
            <ArrowLeft className="size-4" />
            Back
          </Link>
          <LessonCurriculumPanel
            courseTitle={course.title}
            progress={progress}
            modules={modules}
            courseId={courseId}
          />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:flex-row">
      <div className="min-w-0 flex-1 px-0 pb-8 lg:px-6 lg:pt-4">
        <Link
          href={courseDetailPath(courseId)}
          className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-primary-500 lg:hidden"
        >
          ← Back to course
        </Link>

        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-neutral-surface lg:mt-0">
          {lessonSyncing ? (
            <div className="absolute inset-0 flex items-center justify-center bg-neutral-surface">
              <Loader2
                className="size-8 animate-spin text-primary-500"
                aria-hidden
              />
              <span className="sr-only">Loading lesson</span>
            </div>
          ) : lesson.videoUrl ? (
            <video
              key={lesson.id}
              ref={videoRef}
              src={lesson.videoUrl}
              controls
              className="absolute inset-0 size-full bg-black object-contain"
              poster={course.thumbnailUrl ?? undefined}
            >
              <track kind="captions" />
            </video>
          ) : (
            <LessonVideoEmpty className="absolute inset-0" />
          )}
        </div>

        <div className="mt-4 flex w-full flex-wrap items-center gap-2 px-4 lg:px-0">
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
          <Button
            type="button"
            className="ml-auto h-10 shrink-0 rounded-full bg-neutral-black px-5 text-sm font-bold text-white hover:bg-neutral-black/90 disabled:opacity-50"
            disabled={
              lessonSyncing
              || !enrollmentId
              || completeLesson.isPending
              || lesson.completed
            }
            onClick={handleComplete}
          >
            {lesson.completed ? "Completed" : "Mark as completed"}
          </Button>
        </div>

        <nav
          className="mt-4 flex gap-6 overflow-x-auto border-b border-neutral-border px-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:px-0"
          aria-label="Lesson sections"
        >
          {LESSON_TAB_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "relative shrink-0 pb-3 text-sm transition-colors",
                item.id === "curriculum" && "lg:hidden",
                tab === item.id
                  ? "font-bold text-neutral-black"
                  : "text-neutral-placeholder"
              )}
            >
              {item.label}
              {tab === item.id ? (
                <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-primary-500" />
              ) : null}
            </button>
          ))}
        </nav>

        {tab === "curriculum" ? (
          <div className="mx-4 mt-4 dang-surface bg-neutral-white p-4 lg:hidden">
            <LessonCurriculumPanel
              courseTitle={course.title}
              progress={progress}
              modules={modules}
              courseId={courseId}
            />
          </div>
        ) : null}

        {tab === "content" ? (
          lesson.content ? (
            <article
              className={cn(
                "dang-surface mx-4 mt-4 bg-neutral-white p-5 text-sm leading-relaxed text-neutral-dark lg:mx-0",
                lessonSyncing && "pointer-events-none opacity-60",
              )}
            >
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
        ) : tab === "resources" ? (
          lesson.resources.length === 0 ? (
            <LessonResourcesEmpty
              className={cn("mx-4 mt-4 lg:mx-0", lessonSyncing && "opacity-60")}
            />
          ) : (
            <ul
              className={cn(
                "mx-4 mt-4 space-y-2 lg:mx-0",
                lessonSyncing && "pointer-events-none opacity-60",
              )}
            >
              {lesson.resources.map((file) => (
                <li
                  key={file.id}
                  className="dang-surface flex items-center justify-between bg-neutral-white px-4 py-3"
                >
                  <span className="text-sm">{file.title}</span>
                  {file.fileUrl ? (
                    <a
                      href={file.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <CloudDownload className="size-4 text-neutral-placeholder" />
                    </a>
                  ) : (
                    <CloudDownload className="size-4 text-neutral-border" />
                  )}
                </li>
              ))}
            </ul>
          )
        ) : null}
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

function LessonCurriculumPanel({
  courseTitle,
  progress,
  modules,
  courseId,
}: {
  courseTitle: string;
  progress: number;
  modules: Parameters<typeof CourseModuleAccordion>[0]["modules"];
  courseId: string;
}) {
  return (
    <>
      <p className="text-sm font-bold text-neutral-black">{courseTitle}</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-neutral-surface">
        <div
          className="h-full rounded-full bg-primary-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-neutral-placeholder">
        {progress}% complete
      </p>
      <div className="mt-4">
        <CourseModuleAccordion
          modules={modules}
          courseSlug={courseId}
          lessonLinkBase={`/learning/${courseId}/lessons`}
        />
      </div>
    </>
  );
}