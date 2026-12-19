"use client";

import * as React from "react";
import Link from "next/link";

import {
  trendingAsideRows,
  useTrendingInDangQuery,
} from "@/app/(app)/home/api-requests/posts/trending";

export const AsideTrending = React.memo(function AsideTrending() {
  const trendingQuery = useTrendingInDangQuery();
  const rows = trendingQuery.data
    ? trendingAsideRows(trendingQuery.data)
    : [];

  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <h2 className="mb-3 text-sm font-semibold text-neutral-black">
        Trending in DANG
      </h2>

      {trendingQuery.isPending ? (
        <ul className="space-y-3" aria-hidden>
          {[0, 1, 2].map((i) => (
            <li key={i} className="animate-pulse space-y-2 px-1 py-1">
              <div className="h-4 w-4/5 rounded bg-neutral-surface" />
              <div className="h-3 w-1/2 rounded bg-neutral-surface" />
            </li>
          ))}
        </ul>
      ) : trendingQuery.isError ? (
        <p className="text-xs text-neutral-secondary">
          Couldn&apos;t load trending right now.
        </p>
      ) : rows.length === 0 ? (
        <p className="text-xs text-neutral-secondary">
          Nothing trending yet. Check back soon.
        </p>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li key={row.id}>
              <Link
                href={row.href}
                className="block w-full rounded-xl px-1 py-1 transition-colors hover:bg-neutral-surface"
              >
                <span className="block text-sm font-medium text-neutral-black line-clamp-2">
                  {row.title}
                </span>
                <span className="text-xs text-neutral-placeholder">
                  {row.meta}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
});