"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check, Pencil, Sparkles } from "lucide-react";

import { useMemberDiscountQuery } from "@/app/(app)/lifestyle/api-requests/perks";
import { useLifestyleCatalog } from "@/lib/perks/use-lifestyle-catalog";
import { useLifestyleUi } from "@/components/lifestyle/lifestyle-context";
import { LifestyleMemberPerkModal } from "@/components/lifestyle/lifestyle-aside-panels";
import { MembersOnlyBadge } from "@/components/lifestyle/lifestyle-shared";
import { ShopNowButton, ShopNowCard } from "@/components/lifestyle/lifestyle-purchase-link";
import { perksDropToLifestyleProduct } from "@/lib/perks/normalize";
import { EmptyState } from "@/components/ui/empty-state";
import { PagePagination } from "@/components/ui/page-pagination";
import { PastDropRow } from "@/components/lifestyle/lifestyle-shared";
import { formatNaira } from "@/lib/lifestyle-data";

const DEFAULT_HUB_PAGE_SIZE = 10;

function useCountdownTo(endIso: string | null) {
  const [label, setLabel] = React.useState("00:00:00");
  React.useEffect(() => {
    if (!endIso) return;
    const tick = () => {
      const diff = Math.max(0, Date.parse(endIso) - Date.now());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setLabel(
        `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`,
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endIso]);
  return label;
}

export function LifestyleHubView() {
  const { openPerkModal, perkModalOpen, setPerkModalOpen } = useLifestyleUi();
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(DEFAULT_HUB_PAGE_SIZE);
  const {
    featured,
    pastDrops,
    dropsPage,
    isPending,
    isError,
    refetch,
  } = useLifestyleCatalog({ page, pageSize });
  const { data: discount } = useMemberDiscountQuery();
  const countdown = useCountdownTo(featured?.earlyAccessEndsAt ?? null);

  const product = featured ? perksDropToLifestyleProduct(featured) : null;
  const discountSubtitle = discount?.active
    ? "Your member discount is already on"
    : "Member perks on Dang Lifestyle";
  const perkTitle =
    discount?.label
    ?? (discount?.percent != null ? `${discount.percent}% off, always on` : "10% off, always on");
  const perkDescription =
    discount?.description ?? "Your discount is applied automatically at checkout.";

  return (
    <div className="min-h-full w-full bg-neutral-background pb-12">
      <div className="flex flex-wrap items-start justify-between gap-4 pt-2 sm:pt-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-black sm:text-3xl">
            Dang Lifestyle
          </h1>
          <p className="mt-1 text-sm text-neutral-secondary">{discountSubtitle}</p>
        </div>
        <ShopNowButton
          dropId={featured?.id ?? null}
          className="h-11 rounded-full px-6 font-bold"
        />
      </div>

      <button
        type="button"
        onClick={openPerkModal}
        className="mt-6 w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#1E3A4A] via-[#2A4F5E] to-[#1A3340] p-6 text-left text-white shadow-md transition-opacity hover:opacity-95"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold">
          <Check className="size-3.5" strokeWidth={2.5} />
          Member Perk
        </span>
        <p className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
          {perkTitle}
        </p>
        <p className="mt-2 max-w-md text-sm text-white/80">{perkDescription}</p>
      </button>

      <p className="mt-8 text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
        Happening now
      </p>

      {isError ? (
        <p className="mt-3 text-sm text-error">
          Could not load drops.{" "}
          <button type="button" className="font-semibold underline" onClick={() => void refetch()}>
            Retry
          </button>
        </p>
      ) : null}
      {isPending ? (
        <div className="mt-3 h-64 animate-pulse rounded-2xl bg-neutral-surface" />
      ) : product ? (
        <Link
          href={`/lifestyle/products/${product.slug}`}
          className="mt-3 block overflow-hidden rounded-2xl border border-neutral-border bg-neutral-white shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="relative aspect-[16/10] bg-[#D4A574]">
            {featured?.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={featured.imageUrl}
                alt=""
                className="absolute inset-0 size-full object-cover"
              />
            ) : null}
            <MembersOnlyBadge className="absolute left-4 top-4" />
            {featured?.earlyAccessEndsAt ? (
              <span className="absolute bottom-4 right-4 rounded-full bg-neutral-black/75 px-3 py-1.5 font-mono text-xs font-semibold tabular-nums text-white">
                {countdown} left
              </span>
            ) : null}
          </div>
          <div className="p-4 sm:p-5">
            <h2 className="text-lg font-bold text-neutral-black">{product.name}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-lg font-bold text-neutral-black">
                {formatNaira(product.price)}
              </span>
              {product.compareAt > product.price ? (
                <span className="text-sm text-neutral-placeholder line-through">
                  {formatNaira(product.compareAt)}
                </span>
              ) : null}
              {product.savePercent > 0 ? (
                <span className="text-sm font-bold text-emerald-600">
                  SAVE {product.savePercent}%
                </span>
              ) : null}
            </div>
            <p className="mt-4 flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-primary-600">
              Early access drop
              <ArrowRight className="size-4" />
            </p>
          </div>
        </Link>
      ) : (
        <div className="mt-3 rounded-2xl border border-neutral-border bg-neutral-white">
          <EmptyState
            compact
            icon={Sparkles}
            title="No drops live right now"
            description="Check back soon for the next early-access drop."
          />
        </div>
      )}

      <p className="mt-8 text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
        More
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <ShopNowCard dropId={featured?.id ?? null} productSlug={product?.slug} />
        <Link
          href={
            featured
              ? `/lifestyle/tester/apply?dropId=${encodeURIComponent(featured.id)}`
              : "/lifestyle/tester/apply"
          }
          className="dang-surface flex items-center gap-4 bg-emerald-50 p-4 transition-colors hover:bg-emerald-100/80"
        >
          <span className="flex size-12 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
            <Pencil className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-neutral-black">
              Become a tester
            </span>
            <span className="block text-xs text-neutral-secondary">
              Try it before anyone
            </span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-neutral-dark" />
        </Link>
      </div>

      {pastDrops.length > 0 ? (
        <>
          <p className="mt-8 text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
            More drops
          </p>
          <ul className="mt-3 space-y-2">
            {pastDrops.map((drop) => (
              <li key={drop.id}>
                <PastDropRow drop={drop} />
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {(dropsPage?.totalPages ?? 1) > 1 || (dropsPage?.total ?? 0) > pageSize ? (
        <PagePagination
          className="mt-8 border-t border-neutral-border pt-6"
          page={dropsPage?.page ?? page}
          pageSize={dropsPage?.pageSize ?? pageSize}
          totalPages={dropsPage?.totalPages ?? 1}
          pageSizeOptions={[5, 10, 20]}
          disabled={isPending}
          onPageChange={setPage}
          onPageSizeChange={(next) => {
            setPageSize(next);
            setPage(1);
          }}
        />
      ) : null}

      <LifestyleMemberPerkModal
        open={perkModalOpen}
        onOpenChange={setPerkModalOpen}
        discount={discount}
      />
    </div>
  );
}