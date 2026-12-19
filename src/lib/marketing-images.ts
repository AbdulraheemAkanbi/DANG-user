/** Auth / marketing slides reused across events, profile, posts (demo). */
export const MARKETING_SLIDER_IMAGES = [
  "/dang_slyd_1.png",
  "/dang_slyd_2.png",
] as const;

/** Stable demo photo for avatars, cards, and covers from the marketing slider set. */
export function getAvatarImageSrc(seed: string): string {
  return getMarketingImageSrc(`avatar-${seed}`);
}

export function getMarketingImageSrc(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash + seed.charCodeAt(i) * (i + 1)) % 10_000;
  }
  const idx = hash % MARKETING_SLIDER_IMAGES.length;
  return MARKETING_SLIDER_IMAGES[idx];
}