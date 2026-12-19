import { Suspense } from "react";

import { LifestyleFeedbackRoute } from "@/components/lifestyle/lifestyle-feedback-route";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function LifestyleFeedbackPage({ params }: PageProps) {
  const { slug } = await params;

  return (
    <Suspense fallback={null}>
      <LifestyleFeedbackRoute slug={slug} />
    </Suspense>
  );
}