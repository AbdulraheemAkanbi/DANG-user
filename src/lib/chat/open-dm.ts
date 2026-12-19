'use client'

import type { StartDmResponse } from '@/lib/chat/api-types'
import { chatThreadPath } from '@/lib/chat/channel-route'

export function dmThreadHref(dm: StartDmResponse): string {
  return chatThreadPath({ type: dm.type, id: dm.channelId })
}