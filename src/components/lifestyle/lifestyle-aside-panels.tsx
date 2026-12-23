"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Box,
  Check,
  Hourglass,
  MessageCircle,
  Package,
  Pause,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import { useLifestyleUi } from "@/components/lifestyle/lifestyle-context";
import {
  LifestyleAsideSearch,
  PastDropRow,
  ReviewCard,
  TesterHistoryRow,
} from "@/components/lifestyle/lifestyle-shared";
import {
  useMemberDiscountQuery,
  useMyTesterApplicationsQuery,
} from "@/app/(app)/lifestyle/api-requests/perks";
import { ExternalShopLink } from "@/components/lifestyle/lifestyle-purchase-link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  applicationToHistoryItem,
  testerQuoteToReview,
} from "@/lib/perks/normalize";
import { useLifestyleCatalog } from "@/lib/perks/use-lifestyle-catalog";
import type {
  NormalizedMemberDiscount,
  NormalizedTesterApplication,
} from "@/types/perks";

export function LifestyleAsideHub() {
  const { openPerkModal } = useLifestyleUi();
  const { data: discount } = useMemberDiscountQuery();
  const { pastDrops } = useLifestyleCatalog();
  const { data: applications = [] } = useMyTesterApplicationsQuery();

  const perkHeadline =
    discount?.percent != null
      ? `${discount.percent}% off everything`
      : discount?.label ?? "Member discount";

  return (
    <>
      <LifestyleAsideSearch />
      <button
        type="button"
        onClick={openPerkModal}
        className="dang-surface w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#5B6FD4] via-[#6660E0] to-[#4A5CC4] p-4 text-left text-white shadow-sm transition-opacity hover:opacity-95"
      >
        <p className="text-[10px] font-bold uppercase tracking-wider text-white/80">
          Your member perk
        </p>
        <p className="mt-2 text-2xl font-bold leading-tight">{perkHeadline}</p>
        <p className="mt-2 text-xs text-white/75">
          {discount?.description
            ?? "Applied automatically at checkout while your membership is active."}
        </p>
      </button>

      <section className="dang-surface w-full bg-neutral-white p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-neutral-black">
            Your tester status
          </h2>
          <Link
            href="/lifestyle/tester/status"
            className="text-xs font-semibold text-primary-500 hover:text-primary-600"
          >
            History
          </Link>
        </div>
        <ul className="mt-3 space-y-3">
          {applications.length === 0 ? (
            <li>
              <EmptyState
                compact
                className="py-6"
                icon={Hourglass}
                title="No tester applications yet"
                description="Apply when a drop is open — status shows up here."
                actions={
                  <Button variant="outline" size="sm" className="rounded-full" asChild>
                    <Link href="/lifestyle/tester/apply">Become a tester</Link>
                  </Button>
                }
              />
            </li>
          ) : (
            applications.slice(0, 4).map((app) => (
              <TesterStatusRow key={app.id} application={app} />
            ))
          )}
        </ul>
      </section>

      <section className="dang-surface w-full bg-neutral-white p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-neutral-black">Past drops</h2>
          <span className="text-xs font-semibold text-primary-500">See all</span>
        </div>
        <ul className="mt-3 space-y-3">
          {pastDrops.length === 0 ? (
            <li>
              <EmptyState
                compact
                className="py-6"
                icon={Package}
                title="No past drops yet"
                description="Previous Lifestyle drops will appear here after they close."
              />
            </li>
          ) : (
            pastDrops.map((drop) => (
              <li key={drop.id}>
                <PastDropRow drop={drop} />
              </li>
            ))
          )}
        </ul>
      </section>
    </>
  );
}

function TesterStatusRow({
  application: app,
}: {
  application: NormalizedTesterApplication;
}) {
  const Icon =
    app.uiStatus === "due" ? Box : Hourglass;
  const iconClass =
    app.uiStatus === "due"
      ? "bg-primary-50 text-primary-600"
      : "bg-amber-50 text-amber-700";

  return (
    <li className="flex gap-3">
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
      >
        <Icon className="size-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-neutral-black">{app.statusLabel}</p>
        <p className="text-xs text-neutral-secondary">
          {app.dropTitle}
          {app.meta ? ` • ${app.meta}` : ""}
        </p>
      </div>
      {app.writeHref ? (
        <Button
          variant="outline"
          size="sm"
          className="h-8 shrink-0 rounded-full px-3 text-xs font-bold"
          asChild
        >
          <Link href={app.writeHref}>Write</Link>
        </Button>
      ) : null}
    </li>
  );
}

export function LifestyleAsideApply() {
  return (
    <>
      <LifestyleAsideSearch />
      <section className="dang-surface w-full bg-neutral-white p-4">
        <h2 className="text-sm font-bold text-neutral-black">
          What testers get
        </h2>
        <ul className="mt-4 space-y-3">
          <BenefitRow
            icon={Package}
            title="The product, free"
            hint="Shipped to your address"
          />
          <BenefitRow
            icon={MessageCircle}
            title="A say in the next one"
            hint="Your feedback goes to Ifedayo"
          />
          <BenefitRow
            icon={Sparkles}
            title="Early access"
            hint="Before the public drop"
          />
        </ul>
      </section>
      <section className="dang-surface w-full bg-neutral-white p-4">
        <h2 className="text-sm font-bold text-neutral-black">
          How testers are chosen
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-neutral-secondary">
          Active members are more likely to be picked. Keeping a streak, showing
          up in Spaces and having a complete profile all count.
        </p>
      </section>
    </>
  );
}

function BenefitRow({
  icon: Icon,
  title,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  hint: string;
}) {
  return (
    <li className="flex gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-surface text-neutral-dark">
        <Icon className="size-[18px]" />
      </span>
      <div>
        <p className="text-sm font-bold text-neutral-black">{title}</p>
        <p className="text-xs text-neutral-secondary">{hint}</p>
      </div>
    </li>
  );
}

export function LifestyleAsideFeedback() {
  const { data: applications = [], isPending } = useMyTesterApplicationsQuery();
  const history = applications.map(applicationToHistoryItem);

  return (
    <>
      <LifestyleAsideSearch />
      <section className="dang-surface w-full bg-neutral-white p-4">
        <h2 className="text-sm font-bold text-neutral-black">
          Your tester history
        </h2>
        <ul className="mt-3 space-y-3">
          {isPending ? (
            <li className="h-12 animate-pulse rounded-xl bg-neutral-surface" />
          ) : history.length === 0 ? (
            <li>
              <EmptyState
                compact
                className="py-6"
                icon={Hourglass}
                title="No applications yet"
                description="Tester history appears here after you apply for a drop."
              />
            </li>
          ) : (
            history.map((item) => (
              <li key={item.id}>
                <TesterHistoryRow item={item} />
              </li>
            ))
          )}
        </ul>
      </section>
      <section className="dang-surface w-full bg-neutral-white p-4">
        <h2 className="text-sm font-bold text-neutral-black">Where this goes</h2>
        <p className="mt-3 text-sm leading-relaxed text-neutral-secondary">
          Feedback is private to Ifedayo and the team. It is not posted to the
          community unless you ask us to.
        </p>
      </section>
    </>
  );
}

export function LifestyleAsideProductOpen() {
  return (
    <>
      <LifestyleAsideSearch />
      <DropCountdownCard closed={false} />
      <TestersSaidCard />
    </>
  );
}

export function LifestyleAsideProductClosed() {
  return (
    <>
      <LifestyleAsideSearch />
      <DropCountdownCard closed />
      <TestersSaidCard />
    </>
  );
}

function TestersSaidCard() {
  const pathname = usePathname();
  const match = pathname.match(/\/lifestyle\/products\/([^/]+)/);
  const slug = match?.[1];
  const { getDropBySlug, featured } = useLifestyleCatalog();
  const drop = slug ? getDropBySlug(slug) : featured;
  const reviews = (drop?.testerQuotes ?? []).map(testerQuoteToReview);

  return (
    <section className="dang-surface w-full bg-neutral-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-neutral-black">Testers said</h2>
        <span className="text-xs font-semibold text-primary-500">See all</span>
      </div>
      <div className="mt-4 space-y-4">
        {reviews.length === 0 ? (
          <EmptyState
            compact
            className="py-4"
            icon={MessageCircle}
            title="No quotes yet"
            description="Tester feedback for this drop will show here when it’s available."
          />
        ) : (
          reviews.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))
        )}
      </div>
    </section>
  );
}

function useCountdownParts(targetMs: number) {
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, targetMs - now);
  const hrs = Math.floor(diff / 3600000);
  const min = Math.floor((diff % 3600000) / 60000);
  const sec = Math.floor((diff % 60000) / 1000);
  return { hrs, min, sec };
}

function useProductDropFromPath() {
  const pathname = usePathname();
  const match = pathname.match(/\/lifestyle\/products\/([^/]+)/);
  const slug = match?.[1];
  const { getDropBySlug } = useLifestyleCatalog();
  return slug ? getDropBySlug(slug) : null;
}

function DropCountdownCard({ closed }: { closed: boolean }) {
  const drop = useProductDropFromPath();
  const target = drop?.earlyAccessEndsAt
    ? Date.parse(drop.earlyAccessEndsAt)
    : Date.now() + 41 * 3600000;
  const { hrs, min, sec } = useCountdownParts(target);

  if (closed) {
    return (
      <section className="dang-surface w-full bg-neutral-white p-4 sm:p-5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-secondary">
          Early window closed
        </p>
        <h3 className="mt-2 text-base font-bold text-neutral-black">
          This drop is now public.
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-neutral-secondary">
          Member pricing still applies. Your 10% comes off automatically at
          checkout.
        </p>
        <Button
          variant="brand"
          className="mt-4 h-11 w-full rounded-full font-bold"
          asChild
        >
          <ExternalShopLink dropId={drop?.id ?? null}>
            → Shop the public drop
          </ExternalShopLink>
        </Button>
        <p className="mt-3 text-center text-[11px] text-neutral-placeholder">
          Opens the Dang Lifestyle shop. Discounts follow your membership.
        </p>
      </section>
    );
  }

  return (
    <section className="dang-surface w-full bg-neutral-white p-4 sm:p-5">
      <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-secondary">
        Your early window closes in
      </p>
      <p className="mt-3 font-mono text-lg font-bold tabular-nums text-neutral-black sm:text-xl">
        {String(hrs).padStart(2, "0")} hrs : {String(min).padStart(2, "0")}{" "}
        min : {String(sec).padStart(2, "0")} sec
      </p>
      <Button
        variant="brand"
        className="mt-4 h-11 w-full rounded-full font-bold"
        asChild
      >
        <ExternalShopLink dropId={drop?.id ?? null}>
          → Shop this drop
        </ExternalShopLink>
      </Button>
      <p className="mt-3 text-center text-[11px] leading-snug text-neutral-placeholder">
        Opens the Dang Lifestyle shop. After your window this goes public.
      </p>
    </section>
  );
}

export function LifestyleMemberPerkModal({
  open,
  onOpenChange,
  discount,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  discount?: NormalizedMemberDiscount | undefined;
}) {
  const { featured } = useLifestyleCatalog();
  const headline =
    discount?.percent != null
      ? `${discount.percent}% off, always on`
      : discount?.label ?? "Member discount";

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Close"
        onClick={() => onOpenChange(false)}
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-neutral-border bg-neutral-white p-6 shadow-xl">
        <p className="text-[10px] font-bold uppercase tracking-wider text-primary-500">
          Member perk
        </p>
        <h2 className="mt-2 text-2xl font-bold text-neutral-black">{headline}</h2>
        <p className="mt-2 text-sm text-neutral-secondary">
          {discount?.description
            ?? `Every Dang Lifestyle order, for as long as your membership is active.`}
        </p>
        <ul className="mt-5 space-y-3">
          <li>
            <PerkDetail
              icon={Check}
              title="No code to remember"
              body="It comes off the total at checkout automatically"
            />
          </li>
          <li>
            <PerkDetail
              icon={RefreshCw}
              title="Stacks with drops"
              body="Early access prices already include it"
            />
          </li>
          <li>
            <PerkDetail
              icon={Pause}
              title="Pauses with your membership"
              body="If you cancel, the discount stops with it"
            />
          </li>
        </ul>
        <div className="mt-6 flex flex-col gap-2">
          <Button
            variant="brand"
            className="h-11 w-full rounded-full font-bold"
            asChild
          >
            <ExternalShopLink dropId={featured?.id ?? null}>Shop now</ExternalShopLink>
          </Button>
          <Button
            variant="outline"
            className="h-11 w-full rounded-full font-bold"
            onClick={() => onOpenChange(false)}
          >
            Manage membership
          </Button>
        </div>
      </div>
    </div>
  );
}

function PerkDetail({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <div className="flex gap-3 rounded-xl bg-neutral-surface p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-neutral-dark">
        <Icon className="size-4" />
      </span>
      <div>
        <p className="text-sm font-bold text-neutral-black">{title}</p>
        <p className="text-xs text-neutral-secondary">{body}</p>
      </div>
    </div>
  );
}