'use client'

import * as React from 'react'
import Link from 'next/link'
import { Link2 } from 'lucide-react'

import {
  previewToPathDisplay,
  type DangLinkPreview,
} from '@/lib/chat/dang-link-preview'
import { cn } from '@/lib/utils'

type ChatLinkPreviewCardProps = {
  title: string
  path: string
  imageUrl?: string
  imageTone: string
  outbound?: boolean
  receipt?: 'sent' | 'read'
  loading?: boolean
}

export const ChatLinkPreviewCard = React.memo(function ChatLinkPreviewCard({
  title,
  path,
  imageUrl,
  imageTone,
  outbound = true,
  receipt,
  loading,
}: ChatLinkPreviewCardProps) {
  const href = path.startsWith('/') ? path : `/${path}`
  const displayUrl = previewToPathDisplay(path)

  return (
    <div
      className={cn(
        'max-w-sm overflow-hidden rounded-2xl bg-neutral-white',
        outbound
          ? 'ring-1 ring-neutral-border'
          : 'border border-[#ECEBF2]',
        outbound ? 'ml-auto' : '',
      )}
    >
      <Link href={href} className="block">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote preview URLs
          <img
            src={imageUrl}
            alt=""
            className="aspect-[16/10] w-full object-cover"
          />
        ) : (
          <div
            className={cn(
              'aspect-[16/10] bg-gradient-to-br',
              imageTone,
              loading && 'animate-pulse',
            )}
          />
        )}
        <div className={cn('px-4 py-3', outbound ? 'bg-primary-500 text-white' : 'bg-neutral-white text-neutral-black')}>
          <p className="line-clamp-2 text-sm font-bold">{title || (loading ? 'Loading…' : 'Link')}</p>
          <p
            className={cn(
              'mt-1 flex items-center gap-1 truncate text-xs',
              outbound ? 'text-white/85' : 'text-neutral-secondary',
            )}
          >
            <Link2 className="size-3 shrink-0" />
            {displayUrl}
          </p>
        </div>
      </Link>
      {receipt ? (
        <p
          className={cn(
            'px-2 py-1 text-right text-[10px] font-medium',
            receipt === 'read' ? 'text-emerald-600' : 'text-neutral-secondary',
          )}
        >
          {receipt === 'read' ? '✓✓ Read' : '✓ Sent'}
        </p>
      ) : null}
    </div>
  )
})

export function previewCardProps(
  preview: DangLinkPreview,
): Pick<ChatLinkPreviewCardProps, 'title' | 'path' | 'imageUrl' | 'imageTone'> {
  return {
    title: preview.title,
    path: preview.path,
    imageUrl: preview.imageUrl,
    imageTone: preview.imageTone,
  }
}