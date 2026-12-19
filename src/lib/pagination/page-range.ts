/** 1-based page numbers to render (includes ellipsis as -1). */
export function getVisiblePaginationPages(
  page: number,
  totalPages: number,
  siblingCount = 1,
): number[] {
  const safeTotal = Math.max(1, totalPages)
  const safePage = Math.min(Math.max(1, page), safeTotal)

  if (safeTotal <= 7) {
    return Array.from({ length: safeTotal }, (_, i) => i + 1)
  }

  const pages = new Set<number>([1, safeTotal])

  for (
    let i = safePage - siblingCount;
    i <= safePage + siblingCount;
    i += 1
  ) {
    if (i >= 1 && i <= safeTotal) pages.add(i)
  }

  const sorted = Array.from(pages).sort((a, b) => a - b)
  const out: number[] = []

  for (let i = 0; i < sorted.length; i += 1) {
    const current = sorted[i]
    const prev = sorted[i - 1]
    if (i > 0 && prev !== undefined && current - prev > 1) {
      out.push(-1)
    }
    out.push(current)
  }

  return out
}