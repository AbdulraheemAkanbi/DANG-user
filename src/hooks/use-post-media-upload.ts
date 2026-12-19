'use client'

import * as React from 'react'

import {
  pinPostMediaForBackgroundPublish,
  registerPostMediaUpload,
  releasePostMediaHandoff,
  resolvePostMediaUploadIds,
  unpinnedPostMediaUpload,
} from '@/lib/posts/post-media-upload-session'
import { uploadPostMedia } from '@/lib/uploads/upload-member-file'
import { handleApiError } from '@/lib/api-error'
import { useRequest } from '@/hooks/use-request'

export type PostMediaItemStatus = 'uploading' | 'done' | 'error'

export type PendingPostMedia = {
  localId: string
  uploadId?: string
  previewUrl: string
  fileName: string
  kind: 'image' | 'video'
  status: PostMediaItemStatus
  errorMessage?: string
}

const MAX_MEDIA = 4

function newLocalId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `local-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function mediaKind(file: File): 'image' | 'video' {
  return file.type.startsWith('video/') ? 'video' : 'image'
}

function isAbortError(err: unknown) {
  return (
    (err instanceof DOMException && err.name === 'AbortError')
    || (err instanceof Error && err.name === 'AbortError')
    || (err instanceof Error && err.message === 'Upload aborted')
  )
}

function revokePreview(url: string) {
  if (url.startsWith('blob:')) {
    URL.revokeObjectURL(url)
  }
}

export type PostMediaPublishHandoff = {
  resolveUploadIds: () => Promise<string[]>
  cleanup: () => void
}

export function usePostMediaUpload() {
  const request = useRequest()
  const [items, setItems] = React.useState<PendingPostMedia[]>([])
  const [error, setError] = React.useState<string | null>(null)
  const abortByLocalId = React.useRef(new Map<string, AbortController>())
  const detachedRef = React.useRef(false)

  const uploadIds = React.useMemo(
    () =>
      items
        .filter((item) => item.status === 'done' && item.uploadId)
        .map((item) => item.uploadId as string),
    [items],
  )

  const uploading = React.useMemo(
    () => items.some((item) => item.status === 'uploading'),
    [items],
  )

  const hasUploadErrors = React.useMemo(
    () => items.some((item) => item.status === 'error'),
    [items],
  )

  const allMediaReady = React.useMemo(
    () =>
      items.length === 0
      || items.every((item) => item.status === 'done' && item.uploadId),
    [items],
  )

  const uploadOne = React.useCallback(
    async (localId: string, file: File) => {
      const controller = new AbortController()
      abortByLocalId.current.set(localId, controller)

      const uploadPromise = uploadPostMedia(request, file, {
        signal: controller.signal,
      }).then((result) => result.uploadId)

      registerPostMediaUpload(localId, uploadPromise)

      try {
        const uploadId = await uploadPromise
        if (controller.signal.aborted) {
          throw new DOMException('Upload aborted', 'AbortError')
        }

        if (!detachedRef.current) {
          setItems((prev) =>
            prev.map((item) => {
              if (item.localId !== localId) return item
              return {
                ...item,
                status: 'done' as const,
                uploadId,
                errorMessage: undefined,
              }
            }),
          )
        }
        return uploadId
      } catch (err) {
        unpinnedPostMediaUpload(localId)
        if (controller.signal.aborted || isAbortError(err)) {
          if (!detachedRef.current) {
            setItems((prev) => {
              const removed = prev.find((i) => i.localId === localId)
              if (removed) revokePreview(removed.previewUrl)
              return prev.filter((i) => i.localId !== localId)
            })
          }
          throw err
        }
        const message =
          err instanceof Error ? err.message : 'Could not upload media.'
        if (!detachedRef.current) {
          setItems((prev) =>
            prev.map((item) =>
              item.localId === localId
                ? { ...item, status: 'error' as const, errorMessage: message }
                : item,
            ),
          )
          handleApiError(err, {
            fallback: 'Could not upload media. Try again.',
            setError,
          })
        }
        throw err
      } finally {
        abortByLocalId.current.delete(localId)
      }
    },
    [request],
  )

  function addFiles(fileList: FileList | null) {
    if (!fileList?.length) return
    setError(null)
    detachedRef.current = false

    const files = Array.from(fileList)
    const queue: { localId: string; file: File }[] = []

    setItems((prev) => {
      const slots = MAX_MEDIA - prev.length
      if (slots <= 0) {
        setError(`You can attach at most ${MAX_MEDIA} files.`)
        return prev
      }

      const batch = files.slice(0, slots)
      const placeholders: PendingPostMedia[] = batch.map((file) => {
        const localId = newLocalId()
        queue.push({ localId, file })
        return {
          localId,
          previewUrl: URL.createObjectURL(file),
          fileName: file.name,
          kind: mediaKind(file),
          status: 'uploading',
        }
      })

      return [...prev, ...placeholders]
    })

    for (const job of queue) {
      void uploadOne(job.localId, job.file)
    }
  }

  function removeItem(localId: string) {
    const controller = abortByLocalId.current.get(localId)
    controller?.abort()
    abortByLocalId.current.delete(localId)
    unpinnedPostMediaUpload(localId)

    setItems((prev) => {
      const removed = prev.find((item) => item.localId === localId)
      if (removed) revokePreview(removed.previewUrl)
      return prev.filter((item) => item.localId !== localId)
    })
    setError(null)
  }

  function reset() {
    if (detachedRef.current) {
      detachedRef.current = false
      setItems([])
      setError(null)
      return
    }

    for (const controller of Array.from(abortByLocalId.current.values())) {
      controller.abort()
    }
    abortByLocalId.current.clear()
    setItems((prev) => {
      for (const item of prev) {
        unpinnedPostMediaUpload(item.localId)
        revokePreview(item.previewUrl)
      }
      return []
    })
    setError(null)
  }

  const handoffForPublish = React.useCallback((): PostMediaPublishHandoff => {
    detachedRef.current = true
    const snapshot = items
    const localIds = snapshot.map((item) => item.localId)
    pinPostMediaForBackgroundPublish(localIds)

    const handoffItems = snapshot.map((item) => ({
      localId: item.localId,
      status: item.status,
      uploadId: item.uploadId,
    }))

    return {
      resolveUploadIds: () => resolvePostMediaUploadIds(handoffItems),
      cleanup: () => {
        for (const item of snapshot) {
          revokePreview(item.previewUrl)
        }
        releasePostMediaHandoff(localIds)
        detachedRef.current = false
        setItems([])
        setError(null)
      },
    }
  }, [items])

  return {
    items,
    uploadIds,
    uploading,
    allMediaReady,
    hasUploadErrors,
    error,
    addFiles,
    removeItem,
    reset,
    handoffForPublish,
    maxMedia: MAX_MEDIA,
    canAddMore: items.length < MAX_MEDIA,
  }
}