/** Card header / cover gradients — keep class strings literal for Tailwind. */
export const SISTER_COVER_GRADIENTS = [
  'bg-gradient-to-br from-primary-400 via-primary-500 to-primary-700',
  'bg-gradient-to-br from-[#5B8FD4] via-[#4A7FC4] to-[#3A6FA8]',
  'bg-gradient-to-br from-[#4A5568] via-[#5A6578] to-[#2D3748]',
  'bg-gradient-to-br from-secondary-200 via-secondary-400 to-secondary-600',
  'bg-gradient-to-br from-[#6EC4D8] via-tertiary-400 to-[#3A9B8A]',
  'bg-gradient-to-br from-[#E8539B] via-[#D946A8] to-[#9B2C6E]',
] as const

export type SisterCoverGradientClass = (typeof SISTER_COVER_GRADIENTS)[number]

export function sisterCoverClassForId(id: string): SisterCoverGradientClass {
  let hash = 0
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash + id.charCodeAt(i)) % SISTER_COVER_GRADIENTS.length
  }
  return SISTER_COVER_GRADIENTS[hash]
}