"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";

import { usePurchaseLinkQuery } from "@/app/(app)/lifestyle/api-requests/perks";
import { Button } from "@/components/ui/button";

type ShopNowButtonProps = {
  dropId: string | null;
  className?: string;
};

export function ShopNowButton({ dropId, className }: ShopNowButtonProps) {
  const { data: url, isPending } = usePurchaseLinkQuery(dropId);
  const href = url ?? undefined;

  return (
    <Button
      variant="brand"
      className={className}
      asChild
      disabled={!href && isPending}
    >
      {href ? (
        <a href={href} target="_blank" rel="noreferrer">
          {isPending ? "Loading…" : "Shop now"}
        </a>
      ) : (
        <span>{isPending ? "Loading…" : "Shop unavailable"}</span>
      )}
    </Button>
  );
}

type ShopNowCardProps = {
  dropId: string | null;
  productSlug?: string;
};

export function ShopNowCard({ dropId, productSlug }: ShopNowCardProps) {
  const { data: url, isPending } = usePurchaseLinkQuery(dropId);
  const external = Boolean(url)
  const href = url ?? (productSlug ? `/lifestyle/products/${productSlug}` : "/lifestyle")

  const inner = (
    <>
      <span className="flex size-12 items-center justify-center rounded-xl bg-white text-primary-600 shadow-sm">
        <ShoppingBag className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-neutral-black">Shop now</span>
        <span className="block text-xs text-neutral-secondary">
          {isPending ? "Loading…" : "Discount already on"}
        </span>
      </span>
      <ArrowRight className="size-5 shrink-0 text-neutral-dark" />
    </>
  )

  if (external && url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="dang-surface flex items-center gap-4 bg-primary-50 p-4 transition-colors hover:bg-primary-100/80"
      >
        {inner}
      </a>
    )
  }

  return (
    <Link
      href={href}
      className="dang-surface flex items-center gap-4 bg-primary-50 p-4 transition-colors hover:bg-primary-100/80"
    >
      {inner}
    </Link>
  )
}

type ExternalShopLinkProps = {
  dropId: string | null;
  children: ReactNode;
  className?: string;
  fallbackHref?: string;
};

export function ExternalShopLink({
  dropId,
  children,
  className,
  fallbackHref = "https://shop.danglifestyle.com",
}: ExternalShopLinkProps) {
  const { data: url } = usePurchaseLinkQuery(dropId);
  return (
    <a
      href={url ?? fallbackHref}
      target="_blank"
      rel="noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}