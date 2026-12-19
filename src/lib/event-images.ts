import {
  MARKETING_SLIDER_IMAGES,
  getMarketingImageSrc,
} from "@/lib/marketing-images";

export const EVENT_SLIDER_IMAGES = MARKETING_SLIDER_IMAGES;

export function getEventImageSrc(eventId: string): string {
  return getMarketingImageSrc(eventId);
}