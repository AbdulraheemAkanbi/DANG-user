"use client";

import { notFound } from "next/navigation";
import { useSearchParams } from "next/navigation";

import {
  useMyTesterApplicationsQuery,
} from "@/app/(app)/lifestyle/api-requests/perks";
import { useLifestyleCatalog } from "@/lib/perks/use-lifestyle-catalog";
import { LifestyleFeedbackView } from "@/components/lifestyle/lifestyle-feedback-view";

export function LifestyleFeedbackRoute({ slug }: { slug: string }) {
  const searchParams = useSearchParams();
  const applicationIdParam = searchParams.get("applicationId");
  const { getProductBySlug, isPending: dropsLoading } = useLifestyleCatalog();
  const { data: applications, isPending: appsLoading } =
    useMyTesterApplicationsQuery();

  const product = getProductBySlug(slug);
  const application =
    applications?.find(
      (app) =>
        app.id === applicationIdParam
        || app.dropSlug === slug
        || app.dropId === slug,
    ) ?? null;

  if (dropsLoading || appsLoading) {
    return <div className="mx-4 mt-8 h-48 animate-pulse rounded-2xl bg-neutral-surface" />;
  }

  if (!product || !application) {
    notFound();
  }

  return (
    <LifestyleFeedbackView product={product} applicationId={application.id} />
  );
}