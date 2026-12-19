"use client";

import * as React from "react";
import { BookOpen, SearchX } from "lucide-react";

import {
  LEARNING_LIST_DEFAULT_PAGE_SIZE,
  useContinueWatchingQuery,
  useLearningHubQuery,
} from "@/app/(app)/learning/api-requests";
import { CourseCard } from "@/components/learning/course-card";
import { CourseListRow } from "@/components/learning/course-list-row";
import {
  LearningHubHeader,
  type LearningViewMode,
} from "@/components/learning/learning-hub-header";
import { EmptyState } from "@/components/ui/empty-state";
import { PagePagination } from "@/components/ui/page-pagination";
import { getApiErrorMessage } from "@/lib/api-error";
import { filterCoursesByQuery, type LearningHubTab } from "@/lib/learning-data";
import {
  discoverChipToCategoryParam,
  type LearningDiscoverChip,
  type MyCoursesStatusChip,
  myCoursesChipToStatusParam,
} from "@/lib/learning/course-list-ui";
import { lessonPath } from "@/lib/learning/normalize";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const SEARCH_DEBOUNCE_MS = 400;

export function LearningHubView() {
  const [tab, setTab] = React.useState<LearningHubTab>("discover");
  const [discoverChip, setDiscoverChip] =
    React.useState<LearningDiscoverChip>("All");
  const [myStatusChip, setMyStatusChip] =
    React.useState<MyCoursesStatusChip>("All");
  const [view, setView] = React.useState<LearningViewMode>("grid");
  const [query, setQuery] = React.useState("");
  const [debouncedQ, setDebouncedQ] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(
    LEARNING_LIST_DEFAULT_PAGE_SIZE,
  );

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQ(query);
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [query]);

  React.useEffect(() => {
    setPage(1);
  }, [discoverChip, myStatusChip, tab]);

  const hubQuery = useLearningHubQuery(tab, {
    page,
    pageSize,
    category:
      tab === "discover"
        ? discoverChipToCategoryParam(discoverChip)
        : undefined,
    q: tab === "discover" ? debouncedQ : undefined,
    status:
      tab === "my" ? myCoursesChipToStatusParam(myStatusChip) : undefined,
  });

  const continueQuery = useContinueWatchingQuery({
    enabled: tab === "discover",
  });

  const courses = React.useMemo(() => {
    let list = hubQuery.data?.courses ?? [];
    if (tab === "my" && query.trim()) {
      list = filterCoursesByQuery(list, query);
    }
    return list;
  }, [hubQuery.data?.courses, tab, query]);

  const totalPages = hubQuery.data?.totalPages ?? 1;
  const listPage = hubQuery.data?.page ?? page;

  const continueItems = continueQuery.data ?? [];

  return (
    <div className="min-h-full w-full bg-neutral-background px-4 pb-12 sm:px-6">
      <LearningHubHeader
        tab={tab}
        onTabChange={setTab}
        discoverChip={discoverChip}
        onDiscoverChipChange={setDiscoverChip}
        myStatusChip={myStatusChip}
        onMyStatusChipChange={setMyStatusChip}
        view={view}
        onViewChange={setView}
        query={query}
        onQueryChange={setQuery}
      />

      {tab === "discover" && continueItems.length > 0 ? (
        <section className="mt-6 rounded-2xl border border-neutral-border bg-neutral-white p-4">
          <h2 className="text-sm font-bold text-neutral-black">
            Continue watching
          </h2>
          <ul className="mt-3 space-y-2">
            {continueItems.slice(0, 3).map((item) => (
              <li
                key={`${item.courseId}-${item.lessonId}`}
                className="flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-neutral-black">
                    {item.lessonTitle}
                  </p>
                  <p className="truncate text-xs text-neutral-placeholder">
                    {item.courseTitle}
                  </p>
                </div>
                <Button variant="brand" size="sm" className="rounded-full" asChild>
                  <Link href={lessonPath(item.courseId, item.lessonId)}>
                    Resume
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-6">
        {hubQuery.isPending ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="dang-surface h-[320px] animate-pulse bg-neutral-white"
              />
            ))}
          </div>
        ) : hubQuery.isError ? (
          <EmptyState
            icon={SearchX}
            title="Couldn’t load courses"
            description={getApiErrorMessage(
              hubQuery.error,
              "Check your connection and try again.",
            )}
            actions={
              <Button
                variant="brand"
                className="rounded-full"
                onClick={() => hubQuery.refetch()}
              >
                Retry
              </Button>
            }
          />
        ) : courses.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={tab === "my" ? "No courses yet" : "No courses match"}
            description={
              tab === "my"
                ? "Enroll in a course from Discover and it will show up here."
                : "Try a different search or category."
            }
          />
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                hubTab={tab}
                className="h-full"
              />
            ))}
          </div>
        ) : (
          <ul className="space-y-3">
            {courses.map((course) => (
              <li key={course.id}>
                <CourseListRow course={course} hubTab={tab} />
              </li>
            ))}
          </ul>
        )}

        {!hubQuery.isPending && !hubQuery.isError && courses.length > 0 ? (
          <PagePagination
            className="mt-8"
            page={listPage}
            totalPages={totalPages}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        ) : null}
      </div>
    </div>
  );
}