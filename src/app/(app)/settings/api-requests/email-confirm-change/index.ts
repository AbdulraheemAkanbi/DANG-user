/**
 * POST /auth/email/confirm-change — public; `{ token }` from the emailed link.
 *
 * Backend notes: described for admin link-based confirmation. Member flow uses
 * POST /auth/email/change + /auth/email/change/verify instead.
 *
 * Intentionally not called from the app until product/backend confirms this path.
 */

import { postPublic } from '@/hooks/use-request'
import type { ConfirmEmailChangeFromLinkBody } from '@/types/auth'

export async function confirmEmailChangeFromLink(
  body: ConfirmEmailChangeFromLinkBody,
) {
  return postPublic('/auth/email/confirm-change', body)
}