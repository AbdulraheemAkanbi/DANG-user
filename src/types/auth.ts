/** POST /auth/register */
export type RegisterBody = {
  email: string
  password: string
  firstName: string
  lastName: string
  termsVersion: string
  displayName?: string
  handle?: string
  phone?: string
  city?: string
  country?: string
  industry?: string
  businessStage?: string
  faithTradition?: 'CHRISTIAN' | 'MUSLIM' | 'OTHER'
}

/** POST /auth/oauth/google */
export type GoogleOAuthBody = {
  idToken: string
}

/** POST /auth/otp/send */
export type OtpSendBody = {
  phone: string
  channel: 'sms' | 'email'
}

/** POST /auth/otp/verify */
export type OtpVerifyBody = {
  phone: string
  code: string
  firstName: string
  lastName: string
  password: string
  displayName?: string
  termsVersion: string
}

/** POST /auth/email/verify */
export type EmailVerifyBody = {
  code: string
}

/** POST /auth/email/verify/resend */
export type EmailVerifyResendResponse = {
  sent: boolean
  alreadyVerified: boolean
  expiresInSeconds: number
}

/** PATCH /auth/password */
export type ChangePasswordBody = {
  currentPassword: string
  newPassword: string
}

/** POST /auth/email/change */
export type RequestEmailChangeBody = {
  newEmail: string
  currentPassword: string
}

/** POST /auth/email/change/verify */
export type VerifyEmailChangeBody = {
  code: string
}

/**
 * POST /auth/email/confirm-change — [Public] token from emailed link (admins).
 * Not used in member UI until backend/product confirms the flow.
 */
export type ConfirmEmailChangeFromLinkBody = {
  token: string
}

/** POST /auth/phone/change/send-otp */
export type RequestPhoneChangeBody = {
  newPhone: string
  currentPassword: string
}

/** POST /auth/phone/change/verify-otp */
export type VerifyPhoneChangeBody = {
  newPhone: string
  code: string
}

/** GET /auth/sessions — shape TBD; list items normalized in the UI layer. */
export type MemberSessionRecord = {
  id: string
  [key: string]: unknown
}

/** POST /auth/password/reset-request */
export type PasswordResetRequestBody = {
  email?: string
  phone?: string
}

export type PasswordResetAcceptedResponse = {
  accepted: boolean
}

/** POST /auth/password/reset/check */
export type CheckResetCodeBody = {
  code: string
  email?: string
  phone?: string
}

export type CheckResetCodeResponse = {
  valid: boolean
  expiresInSeconds: number
}

/** POST /auth/password/reset */
export type PasswordResetBody = {
  newPassword: string
  token?: string
  email?: string
  phone?: string
  code?: string
}

export type PasswordResetCompleteResponse = {
  reset: boolean
}

/** POST /auth/logout */
export type LogoutBody = {
  refreshToken: string
  allSessions: boolean
}

/** POST /auth/login */
export type LoginBody = {
  email: string
  password: string
}

/** POST /auth/login/2fa */
export type CompleteTwoFactorLoginBody = {
  challengeToken: string
  code: string
}

/** POST /auth/login/2fa/resend */
export type TwoFactorLoginResendBody = {
  challengeToken: string
}

export type StartTwoFactorBody = {
  method: 'APP' | 'SMS'
  currentPassword?: string
}

export type TwoFactorCodeBody = {
  code: string
}

export type TwoFactorPasswordBody = {
  currentPassword?: string
}

export type AuthUserProfile = {
  displayName?: string
  firstName?: string
  lastName?: string
  handle?: string
  avatarUrl?: string
  coverImageUrl?: string
  websiteUrl?: string
  links?: string[]
  jobTitle?: string
  bio?: string
  city?: string
  country?: string
  industry?: string
  businessStage?: string
  interests?: string[]
  timezone?: string
  faithTradition?: string
  profileVisibility?: string
  runsBusiness?: boolean
  termsAcceptedAt?: string
  onboardingStep?: string
  onboardingCompletedAt?: string | null
}

export type AuthUser = {
  id: string
  email: string
  role: string
  membershipTier?: string
  innerCircle?: boolean
  phone?: string
  pendingPhone?: string
  isEmailVerified?: boolean
  isPhoneVerified?: boolean
  twoFactorEnabled?: boolean
  mustChangePassword?: boolean
  createdAt?: string
  profile?: AuthUserProfile
}

export type AuthResponse = {
  accessToken: string
  refreshToken: string
  user: AuthUser
  persistent?: boolean
}

/** Member interest labels from GET /users/interests */
export type ProfileInterest = string

export type UpdateProfileBody = {
  handle?: string
  industry?: string
  runsBusiness?: boolean
  displayName?: string
  firstName?: string
  lastName?: string
  country?: string
  bio?: string
  city?: string
  jobTitle?: string
  websiteUrl?: string
  links?: string[]
  businessStage?: string
  timezone?: string
  faithTradition?: string
  interests?: ProfileInterest[]
  avatarUrl?: string
  coverImageUrl?: string
  avatarUploadId?: string
  removeAvatar?: boolean
  coverUploadId?: string
  removeCover?: boolean
}