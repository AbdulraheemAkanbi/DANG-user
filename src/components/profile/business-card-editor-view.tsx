'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Camera, CloudUpload } from 'lucide-react'

import {
  useCreateBusinessMutation,
  useDirectoryBusinessQuery,
  useUpdateBusinessMutation,
} from '@/app/(app)/directory/api-requests/businesses'
import { SisterPageHeader } from '@/components/sisters/sister-page-header'
import { BusinessCardEditorSkeleton } from '@/components/ui/content-skeleton'
import {
  CountrySelect,
  countryIsoFromStored,
} from '@/components/ui/country-select'
import { Button } from '@/components/ui/button'
import { useAuthSession } from '@/app/signin/request'
import { getCountryByIso } from '@/lib/countries'
import { mutationOnError } from '@/lib/api-error'
import { useRequest } from '@/hooks/use-request'
import { uploadMemberFile } from '@/lib/uploads/upload-member-file'
import { validateProfileImageFile } from '@/lib/uploads/validate-image-file'
import {
  profileBusinessEditorGrid,
  profileBusinessEditorSidebar,
} from '@/lib/layout-breakpoints'
import { cn } from '@/lib/utils'
import type { DirectoryBusinessUpsertInput } from '@/types/directory-business'

type BusinessCardEditorViewProps = {
  businessId?: string
}

export function BusinessCardEditorView({ businessId }: BusinessCardEditorViewProps) {
  const router = useRouter()
  const request = useRequest()
  const isEdit = Boolean(businessId)

  const businessQuery = useDirectoryBusinessQuery(businessId ?? null, isEdit)
  const { data: session } = useAuthSession()
  const createMutation = useCreateBusinessMutation()
  const updateMutation = useUpdateBusinessMutation()

  const [name, setName] = React.useState('')
  const [tagline, setTagline] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [ownerRole, setOwnerRole] = React.useState('')
  const [industry, setIndustry] = React.useState('')
  const [city, setCity] = React.useState('')
  const [countryIso, setCountryIso] = React.useState('NG')
  const [websiteUrl, setWebsiteUrl] = React.useState('')
  const [instagram, setInstagram] = React.useState('')
  const [whatsapp, setWhatsapp] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [showOnProfile, setShowOnProfile] = React.useState(true)
  const [logoUploadId, setLogoUploadId] = React.useState<string | undefined>()
  const [logoPreview, setLogoPreview] = React.useState('')
  const logoInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    const b = businessQuery.data
    if (!b) return
    setName(b.name)
    setTagline(b.tagline)
    setDescription(b.description)
    setOwnerRole(b.ownerRole)
    setIndustry(b.industry)
    setCity(b.city)
    setCountryIso(countryIsoFromStored(b.country) || 'NG')
    setWebsiteUrl(b.websiteUrl)
    setInstagram(b.instagram)
    setWhatsapp(b.whatsapp)
    setEmail(b.email)
    setShowOnProfile(b.showOnProfile)
    setLogoPreview(b.logoUrl)
  }, [businessQuery.data])

  React.useEffect(() => {
    if (isEdit || businessQuery.data) return
    const fromProfile = countryIsoFromStored(session?.profile?.country)
    if (fromProfile) setCountryIso(fromProfile)
  }, [isEdit, businessQuery.data, session?.profile?.country])

  const pending = createMutation.isPending || updateMutation.isPending

  const countryName = countryIso ? getCountryByIso(countryIso).name : ''

  const buildInput = (): DirectoryBusinessUpsertInput => ({
    name,
    tagline,
    description,
    ownerRole,
    industry,
    city,
    country: countryName,
    websiteUrl,
    instagram,
    whatsapp,
    email,
    logoUploadId,
    showOnProfile,
  })

  const onLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const uploaded = await uploadMemberFile(
        request,
        'BUSINESS_LOGO',
        file,
        (f) => validateProfileImageFile(f, 'AVATAR'),
      )
      setLogoUploadId(uploaded.uploadId)
      setLogoPreview(uploaded.fileUrl ?? URL.createObjectURL(file))
    } catch (err) {
      mutationOnError('Could not upload logo')(err)
    } finally {
      e.target.value = ''
    }
  }

  const onLogoRemove = () => {
    setLogoPreview('')
    setLogoUploadId(undefined)
    if (logoInputRef.current) logoInputRef.current.value = ''
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const input = buildInput()
    if (!input.name?.trim()) return

    if (isEdit && businessId) {
      updateMutation.mutate(
        { businessId, input },
        {
          onSuccess: () => router.push('/profile/business-card'),
          onError: mutationOnError('Could not save changes'),
        },
      )
      return
    }

    createMutation.mutate(input, {
      onSuccess: () => router.push('/profile/business-card'),
      onError: mutationOnError('Could not create business'),
    })
  }

  const title = isEdit ? 'Edit Business Card' : 'Add New Business'
  const subtitle = isEdit
    ? 'Update your business information and contact details.'
    : 'Tell members what you do and how to reach you.'

  return (
    <div className="min-h-full w-full bg-neutral-background px-1 pb-10 pt-0 sm:px-2">
      <SisterPageHeader
        title={title}
        subtitle={subtitle}
        backHref="/profile/business-card"
        className="px-1 sm:px-2"
      />

      {isEdit && businessQuery.isPending ? (
        <BusinessCardEditorSkeleton />
      ) : (

      <form
        onSubmit={onSubmit}
        className={cn('mt-6 px-1 sm:px-2', profileBusinessEditorGrid)}
      >
        <section className="dang-surface space-y-4 rounded-[20px] bg-neutral-white p-5 sm:p-6">
          <h2 className="font-bold">Basic information</h2>
          <Field label="Business name" required>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              placeholder="e.g. Amara Skins"
              required
            />
          </Field>
          <Field label="Tagline">
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className={inputClass}
              placeholder="A short line about what you do"
            />
          </Field>
          <Field label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={cnInput('min-h-28 resize-y')}
              placeholder="Tell us more about your business…"
              maxLength={500}
            />
            <p className="mt-1 text-right text-xs text-neutral-placeholder">
              {description.length}/500
            </p>
          </Field>
          <Field label="Your role">
            <input
              value={ownerRole}
              onChange={(e) => setOwnerRole(e.target.value)}
              className={inputClass}
              placeholder="Founder & CEO"
            />
          </Field>
          <Field label="Category">
            <input
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className={inputClass}
              placeholder="Beauty & personal care"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="City">
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={inputClass}
                placeholder="Lagos"
              />
            </Field>
            <Field label="Country">
              <CountrySelect
                value={countryIso}
                onChange={(country) => setCountryIso(country.iso)}
              />
            </Field>
          </div>
          <Field label="Website">
            <input
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              className={inputClass}
              placeholder="yourbusiness.com"
            />
          </Field>
        </section>

        <div className={cn('space-y-4', profileBusinessEditorSidebar)}>
          <input
            ref={logoInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => void onLogoChange(e)}
          />

          <section className="dang-surface rounded-[20px] bg-neutral-white p-5">
            <h2 className="font-bold">Business Logo</h2>
            {isEdit ? (
              <BusinessLogoEditPanel
                logoPreview={logoPreview}
                onPick={() => logoInputRef.current?.click()}
                onRemove={onLogoRemove}
              />
            ) : (
              <BusinessLogoCreatePanel
                logoPreview={logoPreview}
                onPick={() => logoInputRef.current?.click()}
              />
            )}
          </section>

          <section className="dang-surface space-y-3 rounded-[20px] bg-neutral-white p-5">
            <h2 className="font-bold">Social links</h2>
            <Field label="Instagram">
              <input
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className={inputClass}
                placeholder="@handle"
              />
            </Field>
            <Field label="WhatsApp">
              <input
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className={inputClass}
                placeholder="+234 800 000 0000"
              />
            </Field>
            <Field label="Email">
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="hello@business.com"
              />
            </Field>
          </section>

          <section className="dang-surface flex items-center justify-between rounded-[20px] bg-neutral-white p-5">
            <div>
              <p className="text-sm font-bold">Show on profile</p>
              <p className="text-xs text-neutral-secondary">
                Let people discover this business on Dang.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showOnProfile}
              onClick={() => setShowOnProfile((v) => !v)}
              className={
                showOnProfile
                  ? 'h-7 w-12 rounded-full bg-primary-500 p-0.5'
                  : 'h-7 w-12 rounded-full bg-neutral-border p-0.5'
              }
            >
              <span
                className={
                  showOnProfile
                    ? 'block size-6 translate-x-5 rounded-full bg-white transition'
                    : 'block size-6 rounded-full bg-white transition'
                }
              />
            </button>
          </section>

          <div className="flex gap-2 pt-2">
            <Button variant="outline" className="flex-1 rounded-full" asChild>
              <Link href="/profile/business-card">Cancel</Link>
            </Button>
            <Button
              type="submit"
              variant="brand"
              className="flex-1 rounded-full"
              disabled={pending}
            >
              {isEdit ? 'Save Changes' : 'Save & Continue'}
            </Button>
          </div>
        </div>
      </form>
      )}
    </div>
  )
}

function BusinessLogoEditPanel({
  logoPreview,
  onPick,
  onRemove,
}: {
  logoPreview: string
  onPick: () => void
  onRemove: () => void
}) {
  return (
    <div className="mt-4 flex flex-col items-center">
      {logoPreview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoPreview}
          alt=""
          className="size-24 rounded-full object-cover ring-2 ring-white"
        />
      ) : (
        <span className="flex size-24 items-center justify-center rounded-full bg-emerald-50 text-3xl text-emerald-600">
          ✿
        </span>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onPick}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-primary-50 px-4 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-100"
        >
          <Camera className="size-4" strokeWidth={2} />
          Change Photo
        </button>
        <button
          type="button"
          onClick={onRemove}
          disabled={!logoPreview}
          className="text-sm font-semibold text-rose-500 transition-colors hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Remove
        </button>
      </div>
    </div>
  )
}

function BusinessLogoCreatePanel({
  logoPreview,
  onPick,
}: {
  logoPreview: string
  onPick: () => void
}) {
  return (
    <div className="mt-4 rounded-2xl border-2 border-dashed border-primary-300 bg-primary-50/50 px-4 py-8 text-center">
      {logoPreview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoPreview}
          alt=""
          className="mx-auto size-20 rounded-full object-cover"
        />
      ) : (
        <>
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
            <CloudUpload className="size-6" strokeWidth={1.75} />
          </span>
          <p className="mt-3 text-sm font-semibold text-neutral-black">Upload a logo</p>
          <p className="mt-1 text-xs text-neutral-secondary">
            PNG, JPG or SVG · up to 5MB
          </p>
        </>
      )}
      <button
        type="button"
        onClick={onPick}
        className="mt-5 inline-flex h-10 items-center rounded-full bg-primary-50 px-5 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-100"
      >
        Choose File
      </button>
    </div>
  )
}

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-neutral-secondary">
        {label}
        {required ? <span className="text-rose-500"> *</span> : null}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  )
}

const inputClass =
  'w-full rounded-xl border border-neutral-border bg-neutral-white px-3 py-2.5 text-sm outline-none focus:border-primary-400'

function cnInput(extra: string) {
  return `${inputClass} ${extra}`
}
