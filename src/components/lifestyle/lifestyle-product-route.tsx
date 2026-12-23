"use client";

import { notFound } from "next/navigation";

import { useLifestyleCatalog } from "@/lib/perks/use-lifestyle-catalog";
import { LifestyleProductView } from "@/components/lifestyle/lifestyle-product-view";

export function LifestyleProductRoute({ slug }: { slug: string }) {
  const { getDropBySlug, isPending, isError } = useLifestyleCatalog();
  const drop = getDropBySlug(slug);

  if (isError) {
    return (
      <p className="px-4 py-8 text-sm text-error">Could not load this drop.</p>
    );
  }

  if (isPending) {
    return <div className="mx-4 mt-8 h-64 animate-pulse rounded-2xl bg-neutral-surface" />;
  }

  if (!drop) {
    notFound();
  }

  return (
    <LifestyleProductView
      product={{
        id: drop.id,
        slug: drop.slug,
        name: drop.name,
        price: drop.price,
        compareAt: drop.compareAt,
        savePercent: drop.savePercent,
        description: drop.description,
        subtitleMembers: drop.subtitleMembers,
        subtitleClosed: drop.subtitleClosed,
        imageUrl: drop.imageUrl,
        testedWeeks: drop.testedWeeks,
      }}
      setItems={drop.contents}
      dropId={drop.id}
    />
  );
}