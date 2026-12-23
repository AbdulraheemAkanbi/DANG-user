"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";

import { ShopNowButton } from "@/components/lifestyle/lifestyle-purchase-link";
import {
  LifestylePageHeader,
  LifestyleProductThumb,
  MembersOnlyBadge,
} from "@/components/lifestyle/lifestyle-shared";
import type { LifestyleProduct, ProductSetItem } from "@/lib/lifestyle-data";
import { formatNaira } from "@/lib/lifestyle-data";

type LifestyleProductViewProps = {
  product: LifestyleProduct;
  setItems: ProductSetItem[];
  dropId: string;
};

export function LifestyleProductView({
  product,
  setItems,
  dropId,
}: LifestyleProductViewProps) {
  const searchParams = useSearchParams();
  const closed = searchParams.get("window") === "closed";
  const subtitle = closed ? product.subtitleClosed : product.subtitleMembers;

  return (
    <div className="min-h-full w-full bg-neutral-background pb-12">
      <LifestylePageHeader
        backHref="/lifestyle"
        title={product.name}
        subtitle={subtitle}
      />

      <div className="relative mt-6">
        <LifestyleProductThumb large imageUrl={product.imageUrl} />
        <MembersOnlyBadge className="absolute bottom-4 left-4" />
      </div>

      <h2 className="mt-6 text-2xl font-bold text-neutral-black">
        {product.name}
      </h2>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-xl font-bold text-neutral-black">
          {formatNaira(product.price)}
        </span>
        <span className="text-base text-neutral-placeholder line-through">
          {formatNaira(product.compareAt)}
        </span>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-sm font-bold text-emerald-700">
          Save {product.savePercent}%
        </span>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-neutral-secondary">
        {product.description}
      </p>

      <p className="mt-8 text-[11px] font-bold uppercase tracking-wider text-neutral-secondary">
        What is in the set
      </p>
      <div className="mt-8">
        <ShopNowButton
          dropId={dropId}
          className="h-12 w-full rounded-full font-bold"
        />
      </div>

      <ul className="mt-8 space-y-2">
        {setItems.map((item) => (
          <li
            key={item.id}
            className="dang-surface flex items-center gap-3 bg-neutral-white p-3"
          >
            <div className="size-12 shrink-0 rounded-xl bg-[#D4A574]" />
            <span className="flex-1 text-sm font-bold text-neutral-black">
              {item.name}
            </span>
            <span className="text-sm text-neutral-secondary">{item.volume}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}