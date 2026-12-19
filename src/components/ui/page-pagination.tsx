"use client";

import * as React from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

import { getVisiblePaginationPages } from "@/lib/pagination/page-range";
import { cn } from "@/lib/utils";

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

export type PagePaginationProps = {
  page: number;
  pageSize: number;
  totalPages: number;
  pageSizeOptions?: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  disabled?: boolean;
  className?: string;
  showPerPageLabel?: string;
};

export const PagePagination = React.memo(function PagePagination({
  page,
  pageSize,
  totalPages,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onPageChange,
  onPageSizeChange,
  disabled = false,
  className,
  showPerPageLabel = "Show per page",
}: PagePaginationProps) {
  const safeTotalPages = Math.max(1, totalPages)
  const safePage = Math.min(Math.max(1, page), safeTotalPages)
  const visible = getVisiblePaginationPages(safePage, safeTotalPages)

  const canPrev = safePage > 1 && !disabled
  const canNext = safePage < safeTotalPages && !disabled

  if (totalPages <= 0) return null

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-4",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span className="text-xs text-neutral-secondary">{showPerPageLabel}</span>
        <div className="relative">
          <select
            value={pageSize}
            disabled={disabled}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className={cn(
              "h-9 min-w-[72px] appearance-none rounded-lg border border-neutral-border bg-neutral-white",
              "pl-3 pr-8 text-sm font-medium text-neutral-dark outline-none",
              "focus:border-primary-400 focus:ring-2 focus:ring-primary-500/20",
              "disabled:cursor-not-allowed disabled:opacity-60",
            )}
            aria-label={showPerPageLabel}
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-neutral-placeholder"
            aria-hidden
          />
        </div>
      </div>

      <nav className="flex items-center gap-1" aria-label="Pagination">
        <PaginationIconButton
          label="Previous page"
          disabled={!canPrev}
          onClick={() => onPageChange(safePage - 1)}
        >
          <ChevronLeft className="size-4" />
        </PaginationIconButton>

        {visible.map((item, index) =>
          item === -1 ? (
            <span
              key={`ellipsis-${index}`}
              className="flex size-9 items-center justify-center text-sm text-neutral-placeholder"
              aria-hidden
            >
              …
            </span>
          ) : (
            <PaginationPageButton
              key={item}
              page={item}
              active={item === safePage}
              disabled={disabled}
              onClick={() => onPageChange(item)}
            />
          ),
        )}

        <PaginationIconButton
          label="Next page"
          disabled={!canNext}
          onClick={() => onPageChange(safePage + 1)}
        >
          <ChevronRight className="size-4" />
        </PaginationIconButton>
      </nav>
    </div>
  );
});

function PaginationPageButton({
  page,
  active,
  disabled,
  onClick,
}: {
  page: number;
  active: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex size-9 items-center justify-center rounded-lg text-sm font-medium transition-colors",
        active
          ? "bg-primary-500 text-white"
          : "border border-neutral-border bg-neutral-white text-neutral-dark hover:bg-neutral-surface",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      {page}
    </button>
  );
}

function PaginationIconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      className={cn(
        "flex size-9 items-center justify-center rounded-lg border border-neutral-border bg-neutral-white text-neutral-dark transition-colors hover:bg-neutral-surface",
        disabled && "cursor-not-allowed opacity-40 hover:bg-neutral-white",
      )}
    >
      {children}
    </button>
  );
}