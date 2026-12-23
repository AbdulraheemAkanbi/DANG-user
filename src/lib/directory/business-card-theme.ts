export type BusinessCardTheme = {
  background: string
  boxShadow: string
}

/** Figma card skins — cycle by carousel index (and stay stable per business id). */
export const BUSINESS_CARD_THEMES: BusinessCardTheme[] = [
  {
    background:
      'linear-gradient(132.16deg, #9B2D7A 14.89%, #B8419A 50.35%, #C864B0 85.82%)',
    boxShadow: '0px 20px 48px 0px #5E2A664D',
  },
  {
    background:
      'linear-gradient(132.16deg, #6B4BB4 14.89%, #8E62CE 50.35%, #B07FE2 85.82%)',
    boxShadow: '0px 20px 48px 0px #5E2A664D',
  },
]

export function businessCardThemeFor(cardIndex: number): BusinessCardTheme {
  const i = Math.max(0, cardIndex) % BUSINESS_CARD_THEMES.length
  return BUSINESS_CARD_THEMES[i]!
}