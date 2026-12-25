"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Check, ChevronDown, CloudDownload } from "lucide-react";

import { useCourseDetailQuery } from "@/app/(app)/learning/api-requests";
import { CourseModuleAccordion } from "@/components/learning/course-module-accordion";
import { CourseDetailMobileActionBar } from "@/components/learning/course-detail-mobile-action-bar";
import { CourseProgressAside } from "@/components/learning/course-progress-aside";
import { CourseTabBar } from "@/components/learning/course-tab-bar";
import { LiveSessionsPanel } from "@/components/learning/live-sessions-panel";
import { CourseInformationCertificate } from "@/components/learning/course-information-certificate";
import {
  CourseResourcesEmpty,
  LessonVideoEmpty,
} from "@/components/learning/learning-lesson-empty";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api-error";
import { asideVariantForCourse, type CourseDetail, type CourseTabId } from "@/lib/learning-data";
import type { CourseModule } from "@/lib/learning/types";
import type { CourseResource } from "@/lib/learning/types";
import {
  courseDetailMainAsideOnly,
  courseDetailMobileScrollPad,
  courseDetailSideAside,
  courseDetailSideLayout,
} from "@/lib/layout-breakpoints";
import { cn } from "@/lib/utils";

function parseTab(value: string | null): CourseTabId {
  if (value === "content" || value === "live" || value === "resources")
    return value;
  return "information";
}

export function CourseDetailView({ courseId }: { courseId: string }) {
  const searchParams = useSearchParams();
  const tab = parseTab(searchParams.get("tab"));
  const detailQuery = useCourseDetailQuery(courseId);

  if (detailQuery.isPending) {
    return (
      <div className="min-h-full animate-pulse space-y-4 bg-neutral-background pb-12">
        <div className="h-6 w-40 rounded bg-neutral-surface" />
        <div className="h-10 w-3/4 rounded bg-neutral-surface" />
        <div className="aspect-[21/9] rounded-2xl bg-neutral-surface" />
      </div>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Course unavailable"
        description={getApiErrorMessage(
          detailQuery.error,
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

  const { course, modules, resources } = detailQuery.data;
  const asideVariant = asideVariantForCourse(
    course,
    searchParams.get("aside"),
  );

  return (
    <CourseDetailBody
      course={course}
      modules={modules}
      resources={resources}
      tab={tab}
      asideVariant={asideVariant}
    />
  );
}

function CourseDetailBody({
  course,
  modules,
  resources,
  tab,
  asideVariant,
}: {
  course: CourseDetail;
  modules: CourseModule[];
  resources: CourseResource[];
  tab: CourseTabId;
  asideVariant: ReturnType<typeof asideVariantForCourse>;
}) {
  const [aboutOpen, setAboutOpen] = React.useState(false);

  return (
    <div
      className={cn(
        "min-h-full w-full bg-neutral-background pb-12",
        courseDetailMobileScrollPad,
      )}
    >
      <Link
        href="/learning"
        className="inline-flex items-center gap-1 text-sm font-medium text-primary-500 hover:text-primary-600"
      >
        ← Back to Learning Hub
      </Link>

      <p className="mt-4 text-xs font-bold uppercase tracking-wide text-primary-500">
        {course.categoryLabel}
      </p>
      <h1 className="mt-1 text-2xl font-bold text-neutral-black sm:text-3xl">
        {course.title}
      </h1>

      <div className={cn("mt-4", courseDetailSideLayout)}>
        <div className="min-w-0 flex-1">
          {course.thumbnailUrl ? (
            <div className="relative aspect-[21/9] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#B8A99A] via-[#D4C8BC] to-[#EDE6DF]">
              <Image
                src={course.thumbnailUrl}
                alt=""
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 65vw"
                unoptimized
              />
            </div>
          ) : (
            <LessonVideoEmpty className="aspect-[21/9]" />
          )}

          <CourseProgressRail
            course={course}
            modules={modules}
            variant={asideVariant}
            hidePrimaryAction
            className={cn("mt-4", courseDetailMainAsideOnly)}
          />

          <CourseTabBar courseId={course.id} tab={tab} className="mt-6" />

          <div className="mt-6">
            {tab === "information" ? (
              <InformationPanel
                course={course}
                aboutOpen={aboutOpen}
                onToggleAbout={() => setAboutOpen(!aboutOpen)}
              />
            ) : null}
            {tab === "content" ? (
              <div>
                <h2 className="mb-3 text-sm font-bold text-neutral-black">
                  Course Content
                </h2>
                <CourseModuleAccordion
                  modules={modules}
                  courseSlug={course.id}
                />
              </div>
            ) : null}
            {tab === "live" ? (
              <LiveSessionsPanel
                courseId={course.id}
                modules={modules}
                instructorName={course.instructorName}
              />
            ) : null}
            {tab === "resources" ? (
              <ResourcesPanel resources={resources} />
            ) : null}
          </div>
        </div>

        <CourseProgressRail
          course={course}
          modules={modules}
          variant={asideVariant}
          className={courseDetailSideAside}
        />
      </div>

      <CourseDetailMobileActionBar
        course={course}
        modules={modules}
        variant={asideVariant}
      />
    </div>
  );
}

function CourseProgressRail({
  course,
  modules,
  variant,
  className,
  hidePrimaryAction,
}: {
  course: CourseDetail;
  modules: CourseModule[];
  variant: ReturnType<typeof asideVariantForCourse>;
  className?: string;
  hidePrimaryAction?: boolean;
}) {
  return (
    <aside className={className}>
      <CourseProgressAside
        course={course}
        modules={modules}
        variant={variant}
        hidePrimaryAction={hidePrimaryAction}
      />
    </aside>
  );
}

const ABOUT_EXPAND_MIN_CHARS = 500;

function InformationPanel({
  course,
  aboutOpen,
  onToggleAbout,
}: {
  course: CourseDetail;
  aboutOpen: boolean;
  onToggleAbout: () => void;
}) {
  const about = course.about?.trim() ?? "";
  const canExpand = about.length > ABOUT_EXPAND_MIN_CHARS;
  const aboutDisplay =
    !about
      ? "—"
      : canExpand && !aboutOpen
        ? `${about.slice(0, ABOUT_EXPAND_MIN_CHARS)}…`
        : about;

  return (
    <div className="space-y-4">
      <Section title="About the course">
        <p className="text-sm leading-relaxed text-neutral-secondary">
          {aboutDisplay}
        </p>
        {canExpand ? (
          <button
            type="button"
            onClick={onToggleAbout}
            className="mt-2 flex items-center gap-1 text-sm font-medium text-primary-500"
          >
            {aboutOpen ? "Show less" : "Show more"}{" "}
            <ChevronDown
              className={cn("size-4 transition-transform", aboutOpen && "rotate-180")}
            />
          </button>
        ) : null}
      </Section>
      {course.learnItems.length > 0 ? (
        <Section title="What you'll learn">
          <ul className="space-y-2">
            {course.learnItems.map((item) => (
              <li key={item} className="flex gap-2 text-sm text-neutral-dark">
                <Check className="mt-0.5 size-4 shrink-0 text-primary-500" />
                {item}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
      {course.requirements.length > 0 ? (
        <Section title="Requirements">
          <ol className="space-y-2">
            {course.requirements.map((item, i) => (
              <li key={item} className="flex gap-2 text-sm text-neutral-dark">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-600">
                  {i + 1}
                </span>
                {item}
              </li>
            ))}
          </ol>
        </Section>
      ) : null}
      <Section title="Your Instructor">
        <div className="flex items-center gap-3">
          <Avatar
            initials={course.instructorInitials}
            color={course.instructorColor}
            size="md"
            src={course.instructorAvatarUrl ?? undefined}
          />
          <span className="text-sm font-bold text-neutral-black">
            {course.instructorName}
          </span>
        </div>
      </Section>
      <CourseInformationCertificate course={course} />
    </div>
  );
}

function ResourcesPanel({ resources }: { resources: CourseResource[] }) {
  if (resources.length === 0) {
    return <CourseResourcesEmpty />;
  }

  const byModule = new Map<string, CourseResource[]>();
  for (const res of resources) {
    const key = res.moduleTitle ?? "Materials";
    const list = byModule.get(key) ?? [];
    list.push(res);
    byModule.set(key, list);
  }

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-bold text-neutral-black">Course Materials</h2>
      {Array.from(byModule.entries()).map(([title, files]) => (
        <div key={title}>
          <p className="mb-2 text-xs font-bold uppercase text-neutral-placeholder">
            {title}
          </p>
          <ul className="space-y-2">
            {files.map((file) => (
              <li
                key={file.id}
                className="dang-surface flex items-center justify-between bg-neutral-white px-4 py-3"
              >
                <span className="text-sm text-neutral-dark">{file.title}</span>
                {file.fileUrl ? (
                  <a
                    href={file.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neutral-placeholder hover:text-primary-500"
                    aria-label={`Download ${file.title}`}
                  >
                    <CloudDownload className="size-4" />
                  </a>
                ) : (
                  <CloudDownload className="size-4 text-neutral-border" />
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="dang-surface bg-neutral-white p-4 sm:p-5">
      <h2 className="text-sm font-bold text-neutral-black">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}