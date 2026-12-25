"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Clock, Search, SearchX, X } from "lucide-react";

import {
  POSTS_SEARCH_DEFAULT_PAGE_SIZE,
  useClearPostSearchRecentsMutation,
  usePostSearchRecentsQuery,
  usePostsSearchQuery,
  useRemovePostSearchRecentMutation,
  type PostSearchRecent,
} from "@/app/(app)/home/api-requests/posts/search";
import { PostCard } from "@/components/feed/post-card";
import { InPageRightRail } from "@/components/app/in-page-right-rail";
import { SpaceAboutAsideRoute } from "@/components/spaces/space-about-aside-route";
import { CommunityFeedSkeleton } from "@/components/ui/content-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { PagePagination } from "@/components/ui/page-pagination";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  parsePostsSearchSort,
  parsePostsSearchSpaceId,
  postHrefForSearchResult,
  postsSearchPath,
  type PostsSearchSort,
} from "@/lib/posts/search-routes";
import {
  SmartBackButton,
  smartBackIconButtonClass,
} from "@/lib/navigation/smart-back";
import { cn } from "@/lib/utils";

const SEARCH_DEBOUNCE_MS = 500;

const FEED_TABS: { id: PostsSearchSort; label: string }[] = [
  { id: "top", label: "Top" },
  { id: "latest", label: "Latest" },
];

function recentToPath(item: PostSearchRecent, spaceId: string): string {
  if (item.hashtag) {
    return postsSearchPath({
      hashtag: item.hashtag,
      sort: "latest",
      spaceId: spaceId || undefined,
    });
  }
  return postsSearchPath({
    q: item.q ?? item.label,
    sort: "top",
    spaceId: spaceId || undefined,
  });
}

export function CommunityFeedView() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const spaceId = parsePostsSearchSpaceId(searchParams.get("spaceId"));
  const hashtagParam = (searchParams.get("hashtag") ?? "").replace(/^#/, "");
  const qParam = searchParams.get("q") ?? "";
  const rawSort = searchParams.get("sort");
  const sortParam: PostsSearchSort =
    rawSort === "top" || rawSort === "latest"
      ? rawSort
      : hashtagParam && !qParam.trim()
        ? "latest"
        : parsePostsSearchSort(rawSort);

  const [q, setQ] = React.useState(qParam);
  const [debouncedQ, setDebouncedQ] = React.useState(qParam.trim());
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(POSTS_SEARCH_DEFAULT_PAGE_SIZE);

  React.useEffect(() => {
    setQ(qParam);
    setDebouncedQ(qParam.trim());
  }, [qParam]);

  React.useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedQ(q.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(id);
  }, [q]);

  React.useEffect(() => {
    setPage(1);
  }, [debouncedQ, hashtagParam, sortParam, spaceId, pageSize]);

  React.useEffect(() => {
    const trimmed = debouncedQ.trim();
    const fromUrl = qParam.trim();
    if (trimmed === fromUrl) return;

    router.replace(
      postsSearchPath({
        q: trimmed || undefined,
        hashtag: trimmed ? undefined : hashtagParam || undefined,
        sort: sortParam,
        spaceId: spaceId || undefined,
      }),
    );
  }, [debouncedQ, qParam, router, hashtagParam, sortParam, spaceId]);

  const pendingDebounce = q.trim() !== debouncedQ;
  const hasSearchQuery = Boolean(debouncedQ || hashtagParam);
  const idle = !hasSearchQuery && !pendingDebounce;

  const postsQuery = usePostsSearchQuery(
    {
      q: debouncedQ || undefined,
      hashtag: debouncedQ ? undefined : hashtagParam || undefined,
      sort: sortParam,
      spaceId: spaceId || undefined,
      page,
      pageSize,
    },
    hasSearchQuery && !pendingDebounce,
  );

  const recentsQuery = usePostSearchRecentsQuery(idle);
  const clearRecents = useClearPostSearchRecentsMutation();
  const removeRecent = useRemovePostSearchRecentMutation();

  const posts = postsQuery.data?.posts ?? [];
  const totalPages = postsQuery.data?.totalPages ?? 1;

  const returnPath = postsSearchPath({
    q: debouncedQ || undefined,
    hashtag: debouncedQ ? undefined : hashtagParam || undefined,
    sort: sortParam,
    spaceId: spaceId || undefined,
  });

  const showSkeleton =
    hasSearchQuery
    && (pendingDebounce
      || (postsQuery.isPending && !postsQuery.data));

  const setSort = (sort: PostsSearchSort) => {
    router.replace(
      postsSearchPath({
        q: debouncedQ || undefined,
        hashtag: debouncedQ ? undefined : hashtagParam || undefined,
        sort,
        spaceId: spaceId || undefined,
      }),
    );
  };

  const clearQuery = () => {
    setQ("");
    setDebouncedQ("");
    router.replace(
      postsSearchPath({
        hashtag: hashtagParam || undefined,
        sort: sortParam,
        spaceId: spaceId || undefined,
      }),
    );
  };

  const mainColumn = (
    <div className="min-h-full min-w-0 flex-1 bg-neutral-background">
      <header className="sticky top-0 z-20 bg-neutral-background">
        <div className="flex items-center gap-2 bg-neutral-white/95 py-3 backdrop-blur max-[520px]:px-0 min-[521px]:px-3 sm:px-4">
          <SmartBackButton
            fallback="/home"
            className={smartBackIconButtonClass}
            aria-label="Back"
          >
            <ArrowLeft className="size-5" />
          </SmartBackButton>
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder"
              aria-hidden
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={
                spaceId ? "Search in this space" : "Search Community"
              }
              className="h-10 w-full rounded-xl border border-neutral-border bg-neutral-white pl-9 pr-9 text-sm outline-none placeholder:text-neutral-placeholder focus:border-primary-400 focus:ring-2 focus:ring-primary-500/20"
            />
            {q ? (
              <button
                type="button"
                onClick={clearQuery}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-placeholder hover:text-neutral-dark"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>
        </div>
        {hashtagParam && !debouncedQ ? (
          <p className="border-b border-neutral-border bg-neutral-background py-2 text-sm font-semibold text-primary-600 max-[520px]:px-0 min-[521px]:px-4">
            #{hashtagParam}
          </p>
        ) : null}
        {hasSearchQuery ? (
          <div
            role="tablist"
            className="flex w-full border-b border-neutral-border bg-neutral-background"
          >
            {FEED_TABS.map(({ id, label }) => {
              const active = sortParam === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSort(id)}
                  className={cn(
                    "relative flex-1 py-3 text-center text-sm font-medium transition-colors",
                    active
                      ? "text-neutral-black"
                      : "text-neutral-placeholder hover:text-neutral-dark",
                  )}
                >
                  {label}
                  {active ? (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-primary-500" />
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}
      </header>

      {idle ? (
        <section className="py-6 max-[520px]:px-0 min-[521px]:px-4 sm:px-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[10px] font-bold uppercase tracking-wide text-neutral-placeholder">
              Recent searches
            </h2>
            {(recentsQuery.data?.length ?? 0) > 0 ? (
              <button
                type="button"
                disabled={clearRecents.isPending}
                onClick={() => void clearRecents.mutateAsync()}
                className="text-xs font-medium text-primary-500 disabled:opacity-50"
              >
                Clear all
              </button>
            ) : null}
          </div>
          {recentsQuery.isPending ? (
            <div className="mt-3 h-24 animate-pulse rounded-xl bg-neutral-surface" />
          ) : (recentsQuery.data?.length ?? 0) === 0 ? (
            <p className="mt-3 text-sm text-neutral-secondary">
              Search posts and hashtags across Dang — or pick a tag from
              Trending on your feed.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {recentsQuery.data!.map((item) => (
                <li key={item.id}>
                  <div className="dang-surface flex items-center gap-3 bg-neutral-white px-4 py-3">
                    <button
                      type="button"
                      onClick={() => router.push(recentToPath(item, spaceId))}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left text-sm font-medium text-neutral-black"
                    >
                      <Clock className="size-4 shrink-0 text-neutral-placeholder" />
                      <span className="truncate">{item.label}</span>
                    </button>
                    <button
                      type="button"
                      disabled={removeRecent.isPending}
                      onClick={() => void removeRecent.mutateAsync(item.id)}
                      className="shrink-0 text-neutral-placeholder hover:text-neutral-dark"
                      aria-label={`Remove ${item.label}`}
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {hasSearchQuery ? (
        <div className="flex flex-col gap-3 py-4 sm:py-5">
          {postsQuery.isError ? (
            <EmptyState
              icon={Search}
              title="Search failed"
              description={getApiErrorMessage(
                postsQuery.error,
                "Try again in a moment.",
              )}
              iconClassName="text-error"
              iconWrapClassName="bg-secondary-50"
            />
          ) : showSkeleton ? (
            <CommunityFeedSkeleton />
          ) : posts.length === 0 ? (
            <EmptyState
              compact
              icon={SearchX}
              title="No posts found"
              description={
                debouncedQ
                  ? `Nothing matched “${debouncedQ}”.`
                  : `No posts found for #${hashtagParam}.`
              }
            />
          ) : (
            <>
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  spaceId={(post.spaceId ?? spaceId) || undefined}
                  postHref={postHrefForSearchResult(
                    post.id,
                    spaceId || undefined,
                    returnPath,
                  )}
                  cardNavigable
                />
              ))}
              <footer className="border-t border-neutral-border px-4 pt-4">
                <PagePagination
                  page={postsQuery.data?.page ?? page}
                  pageSize={postsQuery.data?.pageSize ?? pageSize}
                  totalPages={totalPages}
                  disabled={postsQuery.isFetching}
                  onPageChange={setPage}
                  onPageSizeChange={(size) => {
                    setPageSize(size);
                    setPage(1);
                  }}
                />
              </footer>
            </>
          )}
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="flex min-h-full w-full items-start gap-4 xl:gap-9">
      {mainColumn}
      {spaceId ? (
        <InPageRightRail>
          <SpaceAboutAsideRoute spaceId={spaceId} />
        </InPageRightRail>
      ) : null}
    </div>
  );
}