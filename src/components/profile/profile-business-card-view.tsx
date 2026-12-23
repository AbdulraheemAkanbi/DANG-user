'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Instagram,
  Mail,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  Briefcase,
  QrCode,
  ScanLine,
  Share,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'

import {
  useDirectoryBusinessInsightsQuery,
  useSaveBusinessMutation,
} from '@/app/(app)/directory/api-requests/businesses'
import { BusinessCardOwnerModals } from '@/components/profile/business-card-owner-modals'
import { useShareSheet } from '@/components/share/use-share-sheet'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { SisterPageHeader } from '@/components/sisters/sister-page-header'
import { BusinessCardHubSkeleton } from '@/components/ui/content-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { businessContactTiles } from '@/lib/directory/business-contacts'
import { formatInsightCount } from '@/lib/directory/business-normalize'
import { businessCardSharePayload } from '@/lib/directory/business-share'
import { businessCardThemeFor } from '@/lib/directory/business-card-theme'
import { mutationOnError } from '@/lib/api-error'
import type { ProfileRecord } from '@/lib/profile-data'
import { profileHref } from '@/lib/profile-data'
import type { DirectoryBusiness } from '@/types/directory-business'
import { cn } from '@/lib/utils'

export type ProfileBusinessCardViewProps = {
  profile: ProfileRecord
  isSelf: boolean
  businesses: DirectoryBusiness[]
  activeBusiness: DirectoryBusiness | null
  cardIndex: number
  setCardIndex: (index: number) => void
  loading: boolean
  archivedCount?: number
}

export function ProfileBusinessCardView({
  profile,
  isSelf,
  businesses,
  activeBusiness,
  cardIndex,
  setCardIndex,
  loading,
  archivedCount = 0,
}: ProfileBusinessCardViewProps) {
  const [ownerModal, setOwnerModal] = React.useState<
    'archive' | 'delete' | 'archived-done' | 'deleted-done' | null
  >(null)
  const [menuOpen, setMenuOpen] = React.useState(false)

  const insightsQuery = useDirectoryBusinessInsightsQuery(
    isSelf ? activeBusiness?.id ?? null : null,
    isSelf && Boolean(activeBusiness?.id),
  )

  const saveBusiness = useSaveBusinessMutation()
  const { openShare, shareDialog } = useShareSheet()

  const contacts = activeBusiness ? businessContactTiles(activeBusiness) : []
  const tags = React.useMemo(() => {
    if (!activeBusiness) return [] as string[]
    const fromServices = activeBusiness.serviceTags.slice(0, 2)
    if (fromServices.length > 0) return fromServices
    if (activeBusiness.industry) return [activeBusiness.industry]
    return []
  }, [activeBusiness])

  const onShare = () => {
    openShare(
      businessCardSharePayload(profile, activeBusiness, cardIndex),
    )
  }

  const subtitle = loading
    ? isSelf
      ? 'Create and manage your digital business card and contact information.'
      : 'Loading business cards…'
    : isSelf
      ? 'Create and manage your digital business card and contact information.'
      : `${profile.name} • ${businesses.length} card${businesses.length === 1 ? '' : 's'}`

  return (
    <div className="min-h-full w-full bg-neutral-background px-1 pb-10 pt-0 sm:px-2">
      <SisterPageHeader
        title={isSelf ? 'My Business Card' : 'Business card'}
        subtitle={subtitle}
        backHref={profileHref(profile, isSelf)}
        className="px-1 sm:px-2"
        trailing={
          isSelf ? (
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 pt-0.5 sm:pt-1">
              {archivedCount > 0 ? (
                <Link
                  href="/profile/business-card/archives"
                  className="text-xs font-semibold text-primary-600 hover:underline"
                >
                  Archives
                </Link>
              ) : null}
              <Button
                variant="brand"
                className="h-10 shrink-0 rounded-full px-4 text-sm"
                asChild
              >
                <Link href="/profile/business-card/new">
                  <Plus className="size-4" />
                  Add New Business
                </Link>
              </Button>
            </div>
          ) : null
        }
      />

      {loading ? (
        <BusinessCardHubSkeleton isSelf={isSelf} />
      ) : isSelf && businesses.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-neutral-border bg-neutral-white px-1 py-6 sm:px-2">
          <EmptyState
            icon={Briefcase}
            title={
              archivedCount > 0
                ? 'No active business cards'
                : 'No business on your profile yet'
            }
            description={
              archivedCount > 0
                ? 'Your businesses are in archives. Restore one or add a new card to show on your profile.'
                : 'Add up to 5 businesses. They appear on your profile and in the directory.'
            }
            actions={
              <>
                <Button variant="brand" className="rounded-full" asChild>
                  <Link href="/profile/business-card/new">
                    {archivedCount > 0 ? 'Add new business' : 'Add your first business'}
                  </Link>
                </Button>
                {archivedCount > 0 ? (
                  <Button variant="outline" className="rounded-full" asChild>
                    <Link href="/profile/business-card/archives">
                      View archives ({archivedCount})
                    </Link>
                  </Button>
                ) : null}
              </>
            }
          />
        </div>
      ) : (
        <div
          className={cn(
            'mt-6 w-full min-w-0 px-1 sm:px-2',
            isSelf
              ? 'mx-auto w-full lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-start lg:gap-10'
              : 'max-w-none',
          )}
        >
          <div className="min-w-0">
            {activeBusiness ? (
              <BusinessGradientCard
                profile={profile}
                business={activeBusiness}
                tags={tags}
                cardIndex={cardIndex}
              />
            ) : null}

            {isSelf && activeBusiness ? (
              <div className="mt-4 flex items-center gap-2">
                <Button variant="brand" className="h-11 flex-1 rounded-full" asChild>
                  <Link href={`/profile/business-card/edit/${activeBusiness.id}`}>
                    <Pencil className="size-4" />
                    Edit Card
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 flex-1 rounded-full"
                  onClick={onShare}
                >
                  <Share className="size-4" />
                  Share
                </Button>
                <Popover open={menuOpen} onOpenChange={setMenuOpen}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex size-11 items-center justify-center rounded-full border border-neutral-border bg-neutral-white"
                      aria-label="More options"
                    >
                      <MoreHorizontal className="size-5" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-52 rounded-2xl p-2">
                    <MenuAction
                      icon={Archive}
                      label="Archive business"
                      onClick={() => {
                        setMenuOpen(false)
                        setOwnerModal('archive')
                      }}
                    />
                    <MenuAction
                      icon={Trash2}
                      label="Delete business"
                      className="text-rose-600"
                      onClick={() => {
                        setMenuOpen(false)
                        setOwnerModal('delete')
                      }}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            ) : null}

            {businesses.length > 0 ? (
              <BusinessCarouselNav
                cardIndex={cardIndex}
                total={businesses.length}
                onPrev={() => setCardIndex(Math.max(0, cardIndex - 1))}
                onNext={() =>
                  setCardIndex(Math.min(businesses.length - 1, cardIndex + 1))
                }
              />
            ) : null}

            {isSelf ? (
              <p className="mt-5 flex items-center gap-2 rounded-2xl bg-primary-50 px-4 py-3 text-xs leading-relaxed text-primary-800">
                <QrCode className="size-4 shrink-0 opacity-80" />
                People can scan your QR code at events to save your card instantly.
              </p>
            ) : null}

            {!isSelf ? (
              <>
                <h2 className="mt-10 text-xs font-bold uppercase tracking-wide text-neutral-secondary">
                  Reach her
                </h2>
                <ContactGrid contacts={contacts} className="mt-4" />
              </>
            ) : null}

            {!isSelf ? (
              <div className="mt-8 space-y-3 xl:hidden">
                <MobileAction
                  primary
                  icon={Download}
                  label="Save to contacts"
                  disabled={!activeBusiness}
                  onClick={() => {
                    if (!activeBusiness) return
                    saveBusiness.mutate(activeBusiness.id, {
                      onSuccess: () => toast.success('Saved'),
                      onError: mutationOnError('Could not save'),
                    })
                  }}
                />
                <MobileAction icon={Share} label="Share card" onClick={onShare} />
              </div>
            ) : null}
          </div>

          {isSelf ? (
            <aside className="mt-10 w-full max-w-[460px] min-w-0 space-y-8 lg:mt-0">
              <section>
                <h2 className="text-xs font-bold uppercase tracking-wide text-neutral-secondary">
                  Reach me
                </h2>
                <ContactList contacts={contacts} className="mt-4" />
              </section>

              <section className="dang-surface bg-neutral-white p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-neutral-black">
                    Card insights
                  </h2>
                  <span className="text-xs text-neutral-secondary">
                    {insightsQuery.data?.periodLabel ?? 'Last 30 days'}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <InsightCard
                    icon={Eye}
                    label="Card views"
                    value={formatInsightCount(insightsQuery.data?.cardViews ?? 0)}
                    loading={insightsQuery.isPending}
                  />
                  <InsightCard
                    icon={Download}
                    label="Saves"
                    value={formatInsightCount(insightsQuery.data?.saves ?? 0)}
                    loading={insightsQuery.isPending}
                  />
                  <InsightCard
                    icon={ScanLine}
                    label="QR scans"
                    value={formatInsightCount(insightsQuery.data?.qrScans ?? 0)}
                    loading={insightsQuery.isPending}
                  />
                </div>
              </section>
            </aside>
          ) : null}
        </div>
      )}

      <BusinessCardOwnerModals
        business={activeBusiness}
        openKind={ownerModal}
        onOpenKindChange={setOwnerModal}
        onAfterChange={() => setCardIndex(0)}
      />
      {shareDialog}
    </div>
  )
}

function BusinessGradientCard({
  profile,
  business,
  tags,
  cardIndex,
}: {
  profile: ProfileRecord
  business: DirectoryBusiness
  tags: string[]
  cardIndex: number
}) {
  const theme = businessCardThemeFor(cardIndex)

  return (
    <article
      className="relative flex h-[300px] w-full flex-col justify-between overflow-hidden rounded-[20px] p-5 text-white sm:p-6"
      style={{
        background: theme.background,
        boxShadow: theme.boxShadow,
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-bold tracking-tight text-white">Dang!</span>
        {business.qrCodeUrl ? (
          <Image
            src={business.qrCodeUrl}
            alt="QR code"
            width={52}
            height={52}
            className="size-[52px] rounded-xl bg-white object-contain p-1"
            unoptimized
          />
        ) : (
          <span className="grid size-[52px] grid-cols-3 gap-0.5 rounded-xl bg-white p-1.5">
            {Array.from({ length: 9 }).map((_, i) => (
              <span key={i} className="size-2 rounded-sm bg-neutral-black/85" />
            ))}
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-1 items-end gap-4 sm:mt-2">
        <Avatar
          initials={profile.initials}
          color={profile.color}
          src={profile.avatarSrc}
          size="xl"
          className="size-[98px] shrink-0 border-2 border-white/35 text-2xl"
        />
        <div className="min-w-0 flex-1 pb-0.5 text-white">
          <p className="text-[27px] font-bold leading-tight text-white">
            {profile.name}
          </p>
          {business.ownerRole ? (
            <p className="text-base text-white/90">{business.ownerRole}</p>
          ) : null}
          <p className="text-base font-semibold text-white">{business.name}</p>
          {business.tagline ? (
            <p className="mt-1 line-clamp-2 text-xs text-white/85">{business.tagline}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        {tags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-primary-600"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : (
          <span />
        )}
        {business.locationLabel ? (
          <p className="shrink-0 text-right text-[11px] text-white/80">
            {business.locationLabel}
          </p>
        ) : null}
      </div>
    </article>
  )
}

function BusinessCarouselNav({
  cardIndex,
  total,
  onPrev,
  onNext,
}: {
  cardIndex: number
  total: number
  onPrev: () => void
  onNext: () => void
}) {
  return (
    <div className="mt-4 flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={onPrev}
        disabled={cardIndex <= 0}
        className="inline-flex size-9 items-center justify-center rounded-full border border-neutral-border bg-neutral-white disabled:opacity-40"
        aria-label="Previous card"
      >
        <ChevronLeft className="size-4" />
      </button>
      <div className="flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={
              i === cardIndex
                ? 'h-2 w-6 rounded-full bg-primary-500'
                : 'size-2 rounded-full bg-neutral-border'
            }
          />
        ))}
      </div>
      <button
        type="button"
        onClick={onNext}
        disabled={cardIndex >= total - 1}
        className="inline-flex size-9 items-center justify-center rounded-full border border-neutral-border bg-neutral-white disabled:opacity-40"
        aria-label="Next card"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  )
}

function ContactList({
  contacts,
  className,
}: {
  contacts: ReturnType<typeof businessContactTiles>
  className?: string
}) {
  if (contacts.length === 0) {
    return (
      <div
        className={cn(
          'dang-surface rounded-[20px] bg-neutral-white px-4 py-6 sm:px-5',
          className,
        )}
      >
        <p className="text-sm text-neutral-secondary">No contact links yet.</p>
      </div>
    )
  }
  return (
    <div
      className={cn(
        'dang-surface divide-y divide-neutral-border overflow-hidden rounded-[20px] bg-neutral-white',
        className,
      )}
    >
      {contacts.map((item) => (
        <ContactRow key={item.id} item={item} />
      ))}
    </div>
  )
}

function ContactGrid({
  contacts,
  className,
}: {
  contacts: ReturnType<typeof businessContactTiles>
  className?: string
}) {
  if (contacts.length === 0) {
    return (
      <p className={cn('text-sm text-neutral-secondary', className)}>
        No contact links yet.
      </p>
    )
  }
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-3 sm:grid-cols-2',
        className,
      )}
    >
      {contacts.map((item) => (
        <ContactTile key={item.id} item={item} />
      ))}
    </div>
  )
}

function contactVisuals(item: ReturnType<typeof businessContactTiles>[number]) {
  const Icon =
    item.id === 'wa'
      ? Phone
      : item.id === 'ig'
        ? Instagram
        : item.id === 'email'
          ? Mail
          : LinkIcon

  const iconTone =
    item.id === 'wa'
      ? 'bg-emerald-50 text-emerald-600'
      : item.id === 'ig'
        ? 'bg-rose-50 text-rose-600'
        : item.id === 'email'
          ? 'bg-orange-50 text-orange-600'
          : 'bg-sky-50 text-sky-600'

  return { Icon, iconTone }
}

function ContactRow({
  item,
}: {
  item: ReturnType<typeof businessContactTiles>[number]
}) {
  const { Icon, iconTone } = contactVisuals(item)

  return (
    <a
      href={item.href}
      target={item.id === 'email' ? undefined : '_blank'}
      rel={item.id === 'email' ? undefined : 'noopener noreferrer'}
      className="flex items-center gap-3 px-4 py-4 transition-colors hover:bg-neutral-surface/40 sm:px-5"
    >
      <span
        className={cn(
          'inline-flex size-12 shrink-0 items-center justify-center rounded-xl',
          iconTone,
        )}
      >
        <Icon className="size-6" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-neutral-black">
          {item.label}
        </span>
        <span className="block truncate text-xs text-neutral-secondary">
          {item.value}
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-neutral-placeholder" />
    </a>
  )
}

function ContactTile({
  item,
}: {
  item: ReturnType<typeof businessContactTiles>[number]
}) {
  const { Icon, iconTone } = contactVisuals(item)

  return (
    <a
      href={item.href}
      target={item.id === 'email' ? undefined : '_blank'}
      rel={item.id === 'email' ? undefined : 'noopener noreferrer'}
      className="flex items-center gap-3 rounded-2xl border border-neutral-border bg-neutral-white p-4 shadow-sm transition-colors hover:bg-neutral-surface/40"
    >
      <span
        className={cn(
          'inline-flex size-16 shrink-0 items-center justify-center rounded-2xl',
          iconTone,
        )}
      >
        <Icon className="size-7" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-neutral-black">
          {item.label}
        </span>
        <span className="block truncate text-xs text-neutral-secondary">
          {item.value}
        </span>
      </span>
      <ChevronRight className="size-4 text-neutral-placeholder" />
    </a>
  )
}

function LinkIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  )
}

function InsightCard({
  icon: Icon,
  label,
  value,
  loading,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  loading?: boolean
}) {
  return (
    <div className="rounded-2xl border border-neutral-border bg-neutral-surface/50 px-2 py-3 text-center">
      <Icon className="mx-auto size-4 text-neutral-placeholder" />
      <p className="mt-2 text-lg font-bold leading-none text-neutral-black">
        {loading ? '—' : value}
      </p>
      <p className="mt-1 text-[10px] leading-tight text-neutral-secondary">{label}</p>
    </div>
  )
}

function MenuAction({
  icon: Icon,
  label,
  onClick,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium hover:bg-neutral-surface',
        className,
      )}
    >
      <Icon className="size-4" />
      {label}
    </button>
  )
}

function MobileAction({
  primary,
  icon: Icon,
  label,
  onClick,
  disabled,
}: {
  primary?: boolean
  icon: React.ComponentType<{ className?: string }>
  label: string
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={
        primary
          ? 'flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary-500 text-sm font-bold text-white disabled:opacity-50'
          : 'flex h-11 w-full items-center justify-center gap-2 rounded-full border border-neutral-border bg-neutral-white text-sm font-bold text-neutral-black'
      }
    >
      <Icon className="size-4" />
      {label}
    </button>
  )
}

/** @deprecated use ProfileBusinessCardAsidePanel in layout */
export function ProfileBusinessCardAside() {
  return null
}