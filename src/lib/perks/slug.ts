export function perksDropSlug(title: string, id: string) {
  const fromTitle = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return fromTitle || id
}