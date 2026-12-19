import { Suspense } from "react";

import { CourseDetailView } from "@/components/learning/course-detail-view";

type PageProps = { params: Promise<{ id: string }> };

export default async function CoursePage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      <CourseDetailView courseId={id} />
    </Suspense>
  );
}