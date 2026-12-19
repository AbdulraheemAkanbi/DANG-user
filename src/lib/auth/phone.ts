import {
  isValidPhoneNumber,
  type CountryCode,
} from 'libphonenumber-js'

import type { AuthData } from '@/components/auth/types'

export function toE164Phone(data: Pick<AuthData, 'phone' | 'countryCode' | 'countryIso'>) {
  return toE164FromDialAndNational(data.countryCode, data.phone)
}

export function toE164FromDialAndNational(dialCode: string, national: string) {
  const digits = national.replace(/\D/g, '')
  const dial = dialCode.replace(/\D/g, '')
  if (!digits) return ''
  return `+${dial}${digits}`
}

export function isValidSignupPhone(data: Pick<AuthData, 'phone' | 'countryIso'>) {
  const digits = data.phone.replace(/\D/g, '')
  if (digits.length < 7) return false
  try {
    return isValidPhoneNumber(
      digits,
      data.countryIso as CountryCode,
    )
  }
  catch {
    return false
  }
}