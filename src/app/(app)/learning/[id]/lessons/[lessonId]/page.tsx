import { Suspense } from "react";

import { LessonPlayerView } from "@/components/learning/lesson-player-view";

type PageProps = {
  params: Promise<{ id: string; lessonId: string }>;
};

export default async function LessonPage({ params }: PageProps) {
  const { id, lessonId } = await params;
  return (
    <Suspense fallback={null}>
      <LessonPlayerView courseId={id} lessonId={lessonId} />
    </Suspense>
  );
}