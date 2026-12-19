'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Camera,
  Check,
  Loader2,
  Lock,
  Users,
  X,
} from 'lucide-react'
import { toast } from 'sonner'

import { useCreateGroupChatMutation } from '@/app/(app)/chat/api-requests'
import { useUsersSearchQuery } from '@/app/(app)/sisters-near-you/api-requests/discovery'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { useRequest } from '@/hooks/use-request'
import {
  clearCreateGroupDraft,
  readCreateGroupDraft,
  writeCreateGroupDraft,
} from '@/lib/chat/create-group-draft'
import { circleThreadPath } from '@/lib/chat/channel-route'
import { uploadChatGroupPhoto } from '@/lib/uploads/upload-member-file'
import { cn } from '@/lib/utils'

type WizardStep = 1 | 2

export function CreateGroupWizard({ step }: { step: WizardStep }) {
  const router = useRouter()
  const request = useRequest()
  const createGroup = useCreateGroupChatMutation()

  const [name, setName] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [photoUploadId, setPhotoUploadId] = React.useState<string | undefined>()
  const [photoPreviewUrl, setPhotoPreviewUrl] = React.useState<string | undefined>()
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false)
  const [memberIds, setMemberIds] = React.useState<string[]>([])
  const [memberLabels, setMemberLabels] = React.useState<Record<string, string>>({})
  const [search, setSearch] = React.useState('')

  React.useEffect(() => {
    const draft = readCreateGroupDraft()
    if (draft) {
      setName(draft.name)
      setDescription(draft.description)
      setPhotoUploadId(draft.photoUploadId)
      setPhotoPreviewUrl(draft.photoPreviewUrl)
      if (draft.memberIds?.length) setMemberIds(draft.memberIds)
      if (draft.memberLabels) setMemberLabels(draft.memberLabels)
    }
  }, [])

  React.useEffect(() => {
    if (step !== 2) return
    const draft = readCreateGroupDraft()
    if (!draft) return
    writeCreateGroupDraft({
      ...draft,
      memberIds,
      memberLabels,
    })
  }, [memberIds, memberLabels, step])

  const searchQuery = useUsersSearchQuery(search, step === 2)
  const results = searchQuery.data ?? []

  const onPickPhoto = React.useCallback(
    async (file: File | undefined) => {
      if (!file) return
      setUploadingPhoto(true)
      try {
        const preview = URL.createObjectURL(file)
        const { uploadId } = await uploadChatGroupPhoto(request, file)
        setPhotoUploadId(uploadId)
        setPhotoPreviewUrl(preview)
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Photo upload failed')
      } finally {
        setUploadingPhoto(false)
      }
    },
    [request],
  )

  const goNext = () => {
    const trimmed = name.trim()
    if (trimmed.length < 2) {
      toast.error('Group name must be at least 2 characters.')
      return
    }
    writeCreateGroupDraft({
      name: trimmed,
      description: description.trim(),
      photoUploadId,
      photoPreviewUrl,
    })
    router.push('/circles/new/members')
  }

  const toggleMember = (id: string, label: string) => {
    setMemberIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id)
      }
      if (prev.length >= 50) {
        toast.error('You can add up to 50 members.')
        return prev
      }
      return [...prev, id]
    })
    setMemberLabels((prev) => ({ ...prev, [id]: label }))
  }

  const create = async () => {
    const draft = readCreateGroupDraft()
    const groupName = (draft?.name ?? name).trim()
    if (groupName.length < 2) {
      toast.error('Add a group name on step 1.')
      router.push('/circles/new')
      return
    }
    if (memberIds.length < 1) {
      toast.error('Add at least one member.')
      return
    }
    try {
      const res = await createGroup.mutateAsync({
        name: groupName,
        description: (draft?.description ?? description).trim() || undefined,
        photoUploadId: draft?.photoUploadId ?? photoUploadId,
        memberIds,
      })
      clearCreateGroupDraft()
      router.push(
        circleThreadPath({ type: res.type || 'messaging', id: res.channelId }),
      )
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Could not create group',
      )
    }
  }

  if (step === 2 && !readCreateGroupDraft() && !name.trim()) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-sm text-neutral-secondary">
          Start with your group details first.
        </p>
        <Button asChild variant="brand" className="rounded-full">
          <Link href="/circles/new">Back to step 1</Link>
        </Button>
      </div>
    )
  }

  const previewName = name.trim() || 'Founders Lounge'
  const previewDesc =
    description.trim()
    || 'A safe space for women building businesses to share wins, losses and lessons.'

  return (
    <div className="min-h-full bg-neutral-background px-4 pb-16 pt-4 lg:px-8">
      <SubHeader
        backHref={step === 1 ? '/circles' : '/circles/new'}
        title="Create a Group"
        subtitle="Bring your people together in a private space."
      />
      <Stepper step={step} />
      <div className="mx-auto mt-8 grid max-w-5xl gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          {step === 1 ? (
            <>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-border bg-neutral-white px-4 py-8 text-center">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploadingPhoto}
                  onChange={(e) => void onPickPhoto(e.target.files?.[0])}
                />
                {photoPreviewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photoPreviewUrl}
                    alt=""
                    className="mb-3 size-24 rounded-2xl object-cover"
                  />
                ) : (
                  <Camera className="mb-2 size-8 text-neutral-secondary" />
                )}
                <p className="text-sm font-bold text-neutral-dark">Group photo</p>
                <p className="mt-1 text-xs text-neutral-secondary">
                  Square image, at least 400×400px
                </p>
                <span className="mt-2 text-sm font-semibold text-primary-600">
                  {uploadingPhoto ? 'Uploading…' : 'Upload photo'}
                </span>
              </label>
              <label className="block text-sm font-bold text-neutral-dark">
                Group name *
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Founders Lounge"
                  className="mt-2 h-12 w-full rounded-2xl border border-neutral-border bg-neutral-white px-4 text-sm font-normal"
                />
              </label>
              <label className="block text-sm font-bold text-neutral-dark">
                Description
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={300}
                  rows={4}
                  className="mt-2 w-full rounded-2xl border border-neutral-border bg-neutral-white p-3 text-sm font-normal"
                />
                <span className="mt-1 block text-right text-xs text-neutral-secondary">
                  {description.length}/300
                </span>
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <PrivacyCard
                  active
                  icon={Lock}
                  title="Private"
                  subtitle="Members join by invite or approval."
                />
                <PrivacyCard
                  icon={Users}
                  title="Public"
                  subtitle="Anyone on Dang can find and join."
                  disabled
                />
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <Button variant="outline" className="rounded-full" asChild>
                  <Link href="/circles">Cancel</Link>
                </Button>
                <Button
                  type="button"
                  variant="brand"
                  className="rounded-full"
                  onClick={goNext}
                >
                  Next: Add members
                </Button>
              </div>
            </>
          ) : (
            <>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members by name or @username"
                className="h-12 w-full rounded-full border border-neutral-border bg-neutral-white px-4 text-sm"
              />
              {memberIds.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {memberIds.map((id) => (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-3 py-1.5 text-sm font-semibold text-primary-700"
                    >
                      {memberLabels[id] ?? 'Member'}
                      <button
                        type="button"
                        aria-label="Remove"
                        onClick={() => toggleMember(id, memberLabels[id] ?? '')}
                      >
                        <X className="size-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
              <ul className="max-h-[420px] space-y-1 overflow-y-auto rounded-2xl border border-neutral-border bg-neutral-white p-2">
                {searchQuery.isPending && search.length >= 2 ? (
                  <li className="flex justify-center py-8">
                    <Loader2 className="size-6 animate-spin text-primary-500" />
                  </li>
                ) : null}
                {search.length >= 2
                  && !searchQuery.isPending
                  && results.length === 0 ? (
                  <li className="py-8 text-center text-sm text-neutral-secondary">
                    No members found
                  </li>
                ) : null}
                {search.length < 2 ? (
                  <li className="py-8 text-center text-sm text-neutral-secondary">
                    Type at least 2 characters to search
                  </li>
                ) : null}
                {results.map((member) => {
                  const selected = memberIds.includes(member.id)
                  return (
                    <li key={member.id}>
                      <button
                        type="button"
                        onClick={() => toggleMember(member.id, member.name)}
                        className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-neutral-surface"
                      >
                        <Avatar
                          initials={member.initials}
                          color={member.color}
                          src={member.avatarUrl}
                          size="md"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold text-neutral-dark">
                            {member.name}
                          </p>
                          <p className="truncate text-xs text-neutral-secondary">
                            {member.handle}
                          </p>
                        </div>
                        <span
                          className={cn(
                            'inline-flex size-6 items-center justify-center rounded-md border-2',
                            selected
                              ? 'border-primary-500 bg-primary-500 text-white'
                              : 'border-neutral-border bg-neutral-white',
                          )}
                        >
                          {selected ? <Check className="size-4" /> : null}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <div className="flex flex-wrap gap-2 pt-2">
                <Button variant="outline" className="rounded-full" asChild>
                  <Link href="/circles/new">Back</Link>
                </Button>
                <Button
                  type="button"
                  variant="brand"
                  className="rounded-full"
                  disabled={createGroup.isPending || memberIds.length < 1}
                  onClick={() => void create()}
                >
                  {createGroup.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    'Create Group'
                  )}
                </Button>
              </div>
            </>
          )}
        </div>
        <PreviewCard
          name={previewName}
          description={previewDesc}
          photoUrl={photoPreviewUrl}
          memberCount={memberIds.length}
        />
      </div>
    </div>
  )
}

function SubHeader({
  backHref,
  title,
  subtitle,
}: {
  backHref: string
  title: string
  subtitle: string
}) {
  return (
    <div className="flex items-start gap-3">
      <Link
        href={backHref}
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white"
      >
        <ArrowLeft className="size-5" />
      </Link>
      <div>
        <h1 className="text-xl font-bold text-neutral-black">{title}</h1>
        <p className="text-sm text-neutral-secondary">{subtitle}</p>
      </div>
    </div>
  )
}

function Stepper({ step }: { step: WizardStep }) {
  return (
    <div className="mx-auto mt-6 flex max-w-5xl items-center gap-4">
      <Step n={1} label="Group details" done={step > 1} active={step === 1} />
      <span className="h-px flex-1 bg-neutral-border" />
      <Step n={2} label="Add members" active={step === 2} />
    </div>
  )
}

function Step({
  n,
  label,
  active,
  done,
}: {
  n: number
  label: string
  active?: boolean
  done?: boolean
}) {
  return (
    <span className="flex items-center gap-2 text-sm">
      <span
        className={cn(
          'flex size-8 items-center justify-center rounded-full font-bold',
          active || done
            ? 'bg-primary-500 text-white'
            : 'bg-neutral-surface text-neutral-secondary',
        )}
      >
        {done ? '✓' : n}
      </span>
      <span className={active ? 'font-bold' : 'text-neutral-secondary'}>
        {label}
      </span>
    </span>
  )
}

function PrivacyCard({
  icon: Icon,
  title,
  subtitle,
  active,
  disabled,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  subtitle: string
  active?: boolean
  disabled?: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border px-4 py-3',
        active
          ? 'border-primary-400 bg-primary-50/60'
          : 'border-neutral-border bg-neutral-white opacity-60',
        disabled && 'pointer-events-none',
      )}
    >
      <Icon className="size-5 text-primary-600" />
      <p className="mt-2 font-bold text-neutral-dark">{title}</p>
      <p className="text-xs text-neutral-secondary">{subtitle}</p>
    </div>
  )
}

function PreviewCard({
  name,
  description,
  photoUrl,
  memberCount,
}: {
  name: string
  description: string
  photoUrl?: string
  memberCount: number
}) {
  return (
    <aside className="h-fit rounded-2xl border border-neutral-border bg-neutral-white p-4 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wide text-neutral-secondary">
        Preview
      </p>
      <div className="mt-3 overflow-hidden rounded-2xl border border-neutral-border">
        <div className="h-24 bg-gradient-to-r from-primary-500 to-pink-400" />
        <div className="relative px-4 pb-4 pt-10">
          <span className="absolute -top-8 left-4 inline-flex size-14 items-center justify-center overflow-hidden rounded-2xl bg-primary-100 text-primary-600 ring-4 ring-white">
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt="" className="size-full object-cover" />
            ) : (
              <Users className="size-7" />
            )}
          </span>
          <p className="flex flex-wrap items-center gap-2 font-bold">
            {name}
            <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700">
              Private
            </span>
          </p>
          <p className="mt-2 line-clamp-3 text-sm text-neutral-secondary">
            {description}
          </p>
          <p className="mt-3 text-xs font-semibold text-neutral-secondary">
            You + {Math.max(memberCount, 0)} member{memberCount === 1 ? '' : 's'}
          </p>
        </div>
      </div>
      <p className="mt-3 rounded-xl bg-primary-50 px-3 py-2 text-xs text-primary-800">
        You&apos;ll be the admin. You can invite more people anytime from Group
        info.
      </p>
    </aside>
  )
}