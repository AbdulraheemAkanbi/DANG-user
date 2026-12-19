/**
 * Survives compose modal unmount — background publish waits on these promises.
 */

const uploadPromises = new Map<string, Promise<string>>()
const resolvedUploadIds = new Map<string, string>()
/** Handed off to background publish — do not delete on compose unmount/abort. */
const pinnedLocalIds = new Set<string>()

export function registerPostMediaUpload(
  localId: string,
  promise: Promise<string>,
) {
  uploadPromises.set(localId, promise)
  void promise
    .then((uploadId) => {
      resolvedUploadIds.set(localId, uploadId)
    })
    .catch(() => {
      if (!pinnedLocalIds.has(localId)) {
        uploadPromises.delete(localId)
        resolvedUploadIds.delete(localId)
      }
    })
}

export function pinPostMediaForBackgroundPublish(localIds: string[]) {
  for (const id of localIds) {
    pinnedLocalIds.add(id)
  }
}

export function unpinnedPostMediaUpload(localId: string) {
  if (pinnedLocalIds.has(localId)) return
  uploadPromises.delete(localId)
  resolvedUploadIds.delete(localId)
}

export type PostMediaHandoffItem = {
  localId: string
  status: 'uploading' | 'done' | 'error'
  uploadId?: string
}

export async function resolvePostMediaUploadIds(
  items: PostMediaHandoffItem[],
): Promise<string[]> {
  const ids: string[] = []
  for (const item of items) {
    const known =
      item.uploadId ?? resolvedUploadIds.get(item.localId)
    if (known) {
      ids.push(known)
      continue
    }
    if (item.status === 'error') {
      throw new Error('A media upload failed. Remove it and try again.')
    }
    const pending = uploadPromises.get(item.localId)
    if (!pending) {
      throw new Error(
        'Media upload was interrupted. Try attaching again and post.',
      )
    }
    ids.push(await pending)
  }
  return ids
}

export function releasePostMediaHandoff(localIds: string[]) {
  for (const id of localIds) {
    pinnedLocalIds.delete(id)
    uploadPromises.delete(id)
    resolvedUploadIds.delete(id)
  }
}