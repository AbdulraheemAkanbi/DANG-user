"use client";

import { notFound } from "next/navigation";

import { useLifestyleCatalog } from "@/lib/perks/use-lifestyle-catalog";
import { LifestyleFeedbackThanksView } from "@/components/lifestyle/lifestyle-feedback-view";

export function LifestyleFeedbackThanksRoute({ slug }: { slug: string }) {
  const { getProductBySlug, isPending } = useLifestyleCatalog();
  const product = getProductBySlug(slug);

  if (isPending) {
    return (
      <div className="mx-4 mt-8 h-48 animate-pulse rounded-2xl bg-neutral-surface" />
    );
  }

  if (!product) notFound();

  return <LifestyleFeedbackThanksView product={product} />;
}