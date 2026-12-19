export function apiHandle(raw: string) {
  return raw
    .toLowerCase()
    .replace(/^@/, '')
    .replace(/\./g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 30)
}