import { Suspense } from "react";

import { LifestyleFeedbackThanksRoute } from "@/components/lifestyle/lifestyle-feedback-thanks-route";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function LifestyleFeedbackThanksPage({
  params,
}: PageProps) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="mx-4 mt-8 h-48 animate-pulse rounded-2xl bg-neutral-surface" />
      }
    >
      <LifestyleFeedbackThanksRoute slug={slug} />
    </Suspense>
  );
}