/** POST /uploads `purpose` (from OpenAPI `CreateUploadDto`) */
export type UploadPurpose =
  | 'CONTENT_COVER'
  | 'CONTENT_AUDIO'
  | 'SPACE_COVER'
  | 'EVENT_COVER'
  | 'ANNOUNCEMENT_IMAGE'
  | 'COURSE_COVER'
  | 'COURSE_VIDEO'
  | 'COURSE_RESOURCE'
  | 'DROP_IMAGE'
  | 'BUSINESS_PROOF'
  | 'SUPPORT_ATTACHMENT'
  | 'BUSINESS_LOGO'
  | 'CHALLENGE_COVER'
  | 'BADGE_IMAGE'
  | 'PLAN_ICON'
  | 'MEMBER_MESSAGE_ATTACHMENT'
  | 'BRANDING_IMAGE'
  | 'CHAT_GROUP_PHOTO'
  | 'AVATAR'
  | 'PROFILE_COVER'
  | 'POST_MEDIA'

/** Profile header uploads */
export type ProfileUploadPurpose = 'AVATAR' | 'PROFILE_COVER'

export type StartUploadBody = {
  purpose: UploadPurpose
  contentType: string
  sizeBytes: number
}

export type NormalizedUploadStart = {
  id: string
  uploadUrl: string
  headers: Record<string, string>
}

export type NormalizedUploadConfirm = {
  uploadId: string
  fileUrl?: string
}