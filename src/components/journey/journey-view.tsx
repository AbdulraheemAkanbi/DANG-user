'use client'

import * as React from 'react'
import Link from 'next/link'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'

import {
  currentMonthParam,
  currentWeekAnchor,
  useJourneyCalendarQuery,
  useJourneyMilestonesQuery,
  useJourneyRecapQuery,
  useJourneyWeekQuery,
  useSaveWeekNoteMutation,
} from '@/app/journey/api-requests'
import { apiMoodToHub } from '@/lib/journey/mood'
import { Button } from '@/components/ui/button'
import { handleApiError } from '@/lib/api-error'
import { cn } from '@/lib/utils'

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  const yy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `${yy}-${mm}`
}

function formatMonthLabel(month: string) {
  const [y, m] = month.split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(y, m - 1, 1))
}

export function JourneyView() {
  const [month, setMonth] = React.useState(currentMonthParam)
  const weekDate = currentWeekAnchor()

  const calendar = useJourneyCalendarQuery(month)
  const recap = useJourneyRecapQuery(month)
  const week = useJourneyWeekQuery(weekDate)
  const milestones = useJourneyMilestonesQuery()
  const saveNote = useSaveWeekNoteMutation()

  const [noteDraft, setNoteDraft] = React.useState('')

  React.useEffect(() => {
    setNoteDraft(week.data?.note ?? '')
  }, [week.data?.note])

  async function handleSaveNote() {
    try {
      await saveNote.mutateAsync({ date: weekDate, note: noteDraft.trim() })
    } catch (error) {
      handleApiError(error, { fallback: 'Could not save your week note.' })
    }
  }

  const recapStats = [
    ['Active days', recap.data?.activeDays ?? 0],
    ['Posts', recap.data?.posts ?? 0],
    ['Points earned', recap.data?.points ?? 0],
    ['Lessons completed', recap.data?.lessons ?? 0],
    ['Events attended', recap.data?.events ?? 0],
    ['Badges earned', recap.data?.badges ?? 0],
  ] as const

  return (
    <div className="min-h-full w-full bg-neutral-background pb-12">
      <header className="pt-2 sm:pt-4">
        <div className="flex items-start gap-3">
          <Link
            href="/profile"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-neutral-white transition-colors hover:bg-neutral-surface"
            aria-label="Back to profile"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-neutral-black sm:text-3xl">
              My Journey
            </h1>
            <p className="mt-1 text-sm text-neutral-secondary">
              Mood, recap and milestones — private to you.
            </p>
          </div>
        </div>
      </header>

      <div className="mt-6 space-y-5">
        <section className="dang-surface overflow-hidden rounded-2xl bg-neutral-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-sm font-bold text-neutral-black">Month recap</h2>
            <div className="inline-flex items-center gap-1 rounded-full border border-neutral-border bg-neutral-surface p-1">
              <button
                type="button"
                aria-label="Previous month"
                className="inline-flex size-8 items-center justify-center rounded-full text-neutral-secondary transition-colors hover:bg-neutral-white hover:text-neutral-black"
                onClick={() => setMonth((m) => shiftMonth(m, -1))}
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="min-w-[9rem] px-2 text-center text-sm font-semibold text-neutral-black">
                {formatMonthLabel(month)}
              </span>
              <button
                type="button"
                aria-label="Next month"
                className="inline-flex size-8 items-center justify-center rounded-full text-neutral-secondary transition-colors hover:bg-neutral-white hover:text-neutral-black"
                onClick={() => setMonth((m) => shiftMonth(m, 1))}
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          {recap.isPending ? (
            <div className="mt-5 h-20 animate-pulse rounded-xl bg-neutral-surface" />
          ) : recap.isError ? (
            <p className="mt-5 text-sm text-rose-600">Could not load recap.</p>
          ) : (
            <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {recapStats.map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-neutral-border bg-neutral-surface px-4 py-3"
                >
                  <dt className="text-xs font-medium text-neutral-secondary">
                    {label}
                  </dt>
                  <dd className="mt-1 text-xl font-bold tabular-nums text-neutral-black">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <section className="dang-surface overflow-hidden rounded-2xl bg-neutral-white p-5 sm:p-6">
          <h2 className="text-sm font-bold text-neutral-black">Mood calendar</h2>
          <p className="mt-1 text-xs text-neutral-secondary">
            {formatMonthLabel(month)}
          </p>

          <h3 className="sr-only">Days of the month</h3>
          <div
            className="mt-4 grid grid-cols-7 gap-2 sm:gap-3"
            role="row"
            aria-hidden
          >
            {WEEKDAY_LABELS.map((label) => (
              <span
                key={`head-${label}`}
                className="pb-1 text-center text-[10px] font-semibold uppercase tracking-wide text-neutral-placeholder"
              >
                {label}
              </span>
            ))}
          </div>

          {calendar.isPending ? (
            <div className="mt-3 h-32 animate-pulse rounded-xl bg-neutral-surface" />
          ) : calendar.isError ? (
            <p className="mt-3 text-sm text-rose-600">Could not load calendar.</p>
          ) : (
            <ul className="mt-2 grid grid-cols-7 gap-2 sm:gap-3">
              {calendar.data?.days.length ? (
                calendar.data.days.map((day) => {
                  const hub = apiMoodToHub(day.mood)
                  return (
                    <li
                      key={day.date}
                      title={day.date}
                      className={cn(
                        'flex aspect-square flex-col items-center justify-center rounded-xl border text-xs transition-colors',
                        day.active
                          ? 'border-primary-200 bg-primary-50'
                          : 'border-neutral-border bg-neutral-surface',
                      )}
                    >
                      <span className="text-base leading-none">
                        {hub?.emoji ?? '·'}
                      </span>
                      <span className="mt-1 text-[10px] font-medium tabular-nums text-neutral-placeholder">
                        {day.date.slice(-2)}
                      </span>
                    </li>
                  )
                })
              ) : (
                <li className="col-span-7 py-6 text-center text-sm text-neutral-secondary">
                  No calendar data for this month yet.
                </li>
              )}
            </ul>
          )}
        </section>

        <section className="dang-surface overflow-hidden rounded-2xl bg-neutral-white p-5 sm:p-6">
          <h2 className="text-sm font-bold text-neutral-black">Weekly reflection</h2>
          <p className="mt-1 text-xs text-neutral-secondary">
            Week of {week.data?.weekStart || weekDate}
            {week.data?.weekEnd ? ` – ${week.data.weekEnd}` : ''}
          </p>

          {week.isPending ? (
            <div className="mt-4 h-16 animate-pulse rounded-xl bg-neutral-surface" />
          ) : week.isError ? (
            <p className="mt-4 text-sm text-rose-600">Could not load week.</p>
          ) : (
            <ul className="mt-4 grid grid-cols-7 gap-2 sm:gap-3">
              {week.data?.days.map((day) => {
                const hub = apiMoodToHub(day.mood)
                return (
                  <li
                    key={day.date}
                    className="flex flex-col items-center gap-2 text-center"
                  >
                    <span
                      className={cn(
                        'flex size-11 w-full max-w-[3rem] items-center justify-center rounded-full text-sm',
                        day.active
                          ? 'bg-amber-100 text-neutral-black'
                          : 'border border-neutral-border bg-neutral-white',
                      )}
                    >
                      {hub?.emoji ?? '·'}
                    </span>
                    <span className="text-[10px] font-medium tabular-nums text-neutral-placeholder">
                      {day.date.slice(5)}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}

          <label className="mt-6 block text-sm font-semibold text-neutral-black">
            Private week note
            <textarea
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              maxLength={1000}
              rows={4}
              placeholder="How was this week for you?"
              className="mt-2 w-full resize-none rounded-xl border border-neutral-border px-4 py-3 text-sm outline-none ring-primary-200 focus:ring-2"
            />
          </label>
          <Button
            type="button"
            variant="brand"
            size="sm"
            className="mt-4 rounded-full px-6"
            disabled={saveNote.isPending}
            onClick={() => void handleSaveNote()}
          >
            {saveNote.isPending ? 'Saving…' : 'Save note'}
          </Button>
        </section>

        <section className="dang-surface overflow-hidden rounded-2xl bg-neutral-white p-5 sm:p-6">
          <h2 className="text-sm font-bold text-neutral-black">Milestones</h2>
          {milestones.isPending ? (
            <div className="mt-4 h-20 animate-pulse rounded-xl bg-neutral-surface" />
          ) : milestones.isError ? (
            <p className="mt-4 text-sm text-rose-600">Could not load milestones.</p>
          ) : milestones.data?.length ? (
            <ul className="mt-4 space-y-3">
              {milestones.data.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-neutral-border px-4 py-3 text-sm"
                >
                  <p className="font-semibold text-neutral-black">{item.title}</p>
                  {item.description ? (
                    <p className="mt-0.5 text-neutral-secondary">{item.description}</p>
                  ) : null}
                  <p className="mt-1 text-xs text-neutral-placeholder">
                    {item.kind}
                    {item.earnedAt ? ` · ${item.earnedAt}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-neutral-secondary">
              No milestones yet — keep checking in and finishing challenges.
            </p>
          )}
        </section>
      </div>
    </div>
  )
}