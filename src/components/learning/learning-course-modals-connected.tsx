"use client";

import { usePathname } from "next/navigation";

import { useCourseDetailQuery } from "@/app/(app)/learning/api-requests";
import { LearningModals } from "@/components/learning/learning-modals";

/** Keeps enroll / completion / certificate modals mounted on course detail (incl. right rail). */
export function LearningCourseModalsConnected() {
  const pathname = usePathname();
  const match = pathname.match(/^\/learning\/([^/]+)/);
  const courseId = match?.[1];
  const detailQuery = useCourseDetailQuery(courseId ?? null);

  if (!courseId || !detailQuery.data) return null;

  return <LearningModals course={detailQuery.data.course} />;
}