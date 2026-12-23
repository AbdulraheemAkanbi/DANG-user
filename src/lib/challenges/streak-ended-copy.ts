export type StreakEndedCopy = {
  title: string
  detail: string
  asideDetail: string
}

/** Split `GET /streaks/me` or journey `endedMessage` for main + aside UI. */
export function streakEndedCopy(message: string | null | undefined): StreakEndedCopy {
  const raw = message?.trim()
  if (!raw) {
    return {
      title: 'Your streak ended',
      detail: 'Check in today and you start again at one.',
      asideDetail: 'Check in to start again.',
    }
  }

  const dot = raw.indexOf('. ')
  if (dot > 0) {
    const title = raw.slice(0, dot + 1).trim()
    const detail = raw.slice(dot + 2).trim()
    return {
      title,
      detail,
      asideDetail: asideFromDetail(detail),
    }
  }

  return {
    title: raw,
    detail: 'Check in today and you start again at one.',
    asideDetail: 'Check in to start again.',
  }
}

function asideFromDetail(detail: string): string {
  const firstDot = detail.indexOf('. ')
  if (firstDot > 0) {
    const line = detail.slice(0, firstDot + 1).trim()
    const rest = detail.slice(firstDot + 2).trim()
    if (/check in/i.test(rest)) {
      const short = rest.replace(/check in today and you /i, 'Check in to ').trim()
      return `${line} ${short}`
    }
    return line
  }
  return detail
}