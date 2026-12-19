"use client";

import * as React from "react";

import { useUsersDirectoryInfiniteQuery } from "@/app/(app)/directory/api-requests";
import { SisterListRowConnected } from "@/components/sisters/sister-list-row-connected";
import { SistersCategoryChips } from "@/components/sisters/sisters-category-chips";
import { SisterPageHeader } from "@/components/sisters/sister-page-header";
import { Button } from "@/components/ui/button";
import { categoryToNearbyInterest } from "@/lib/sisters/normalize";
import type { SisterCategory } from "@/lib/sisters-data";

export function MemberDirectoryView() {
  const [category, setCategory] = React.useState<SisterCategory>("All");
  const interest = categoryToNearbyInterest(category);

  const directoryQuery = useUsersDirectoryInfiniteQuery({ interest });
  const items = React.useMemo(
    () => directoryQuery.data?.pages.flatMap((p) => p.items) ?? [],
    [directoryQuery.data],
  );
  const total = directoryQuery.data?.pages[0]?.total;

  const subtitle = React.useMemo(() => {
    if (directoryQuery.isPending) return "Loading members…";
    const n = total ?? items.length;
    if (n === 0) return "No members match these filters yet.";
    return `${n} member${n === 1 ? "" : "s"} in the directory`;
  }, [directoryQuery.isPending, items.length, total]);

  return (
    <div className="min-h-full w-full bg-neutral-background pb-8">
      <SisterPageHeader
        title="Member directory"
        subtitle={subtitle}
        backHref="/home"
      />

      <SistersCategoryChips
        value={category}
        onChange={setCategory}
        className="mt-4"
      />

      <div className="mt-6 space-y-3">
        {directoryQuery.isPending ? (
          [0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl bg-neutral-surface"
            />
          ))
        ) : items.length === 0 ? (
          <p className="text-sm text-neutral-secondary">
            Try another category or check back later.
          </p>
        ) : (
          items.map((sister) => (
            <SisterListRowConnected key={sister.id} sister={sister} />
          ))
        )}
      </div>

      {directoryQuery.hasNextPage ? (
        <Button
          variant="outline"
          className="mt-4 w-full rounded-full"
          disabled={directoryQuery.isFetchingNextPage}
          onClick={() => directoryQuery.fetchNextPage()}
        >
          {directoryQuery.isFetchingNextPage ? "Loading…" : "Load more"}
        </Button>
      ) : null}
    </div>
  );
}