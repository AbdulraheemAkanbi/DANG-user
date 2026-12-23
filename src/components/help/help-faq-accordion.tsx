'use client'

import * as React from 'react'
import { ChevronDown } from 'lucide-react'

import {
  useHelpArticleFeedbackMutation,
  useHelpArticleQuery,
} from '@/app/(app)/help/api-requests'
import { mutationOnError } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import type { HelpArticle } from '@/types/help'

type HelpFaqAccordionProps = {
  faqs: HelpArticle[]
  defaultOpenId?: string
}

function FaqAnswerPanel({ article }: { article: HelpArticle }) {
  const needsFetch = !article.answer.trim()
  const detail = useHelpArticleQuery(
    needsFetch ? article.id : null,
    needsFetch,
  )
  const feedback = useHelpArticleFeedbackMutation()
  const answer = article.answer.trim() || detail.data?.answer || ''
  const loadingAnswer = needsFetch && detail.isPending

  const vote = (helpful: boolean) => {
    feedback.mutate(
      { articleId: article.id, helpful },
      { onError: mutationOnError('Could not save feedback') },
    )
  }

  return (
    <div className="mx-2 mt-2 rounded-2xl bg-primary-50/40 px-5 py-4 text-sm text-neutral-dark">
      {loadingAnswer ? (
        <div className="space-y-2" aria-hidden>
          <div className="h-4 w-full animate-pulse rounded bg-neutral-surface/80" />
          <div className="h-4 w-11/12 animate-pulse rounded bg-neutral-surface/80" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-neutral-surface/80" />
        </div>
      ) : (
        <p className="whitespace-pre-wrap">{answer}</p>
      )}
      <p className="mt-4 text-xs text-neutral-secondary">
        Was this helpful?{' '}
        <button
          type="button"
          disabled={feedback.isPending}
          onClick={() => vote(true)}
          className="font-semibold text-primary-600 hover:underline disabled:opacity-50"
        >
          Yes
        </button>{' '}
        <button
          type="button"
          disabled={feedback.isPending}
          onClick={() => vote(false)}
          className="font-semibold text-primary-600 hover:underline disabled:opacity-50"
        >
          No
        </button>
        {feedback.isSuccess ? (
          <span className="ml-2 text-emerald-600">Thanks for your feedback!</span>
        ) : null}
      </p>
    </div>
  )
}

export const HelpFaqAccordion = React.memo(function HelpFaqAccordion({
  faqs,
  defaultOpenId,
}: HelpFaqAccordionProps) {
  const [openId, setOpenId] = React.useState(defaultOpenId ?? faqs[0]?.id ?? '')

  React.useEffect(() => {
    if (!openId && faqs[0]?.id) setOpenId(faqs[0].id)
  }, [faqs, openId])

  return (
    <ul className="space-y-3">
      {faqs.map((faq, index) => {
        const open = openId === faq.id
        return (
          <li key={faq.id}>
            <button
              type="button"
              onClick={() => setOpenId(open ? '' : faq.id)}
              className={cn(
                'flex w-full items-center gap-4 rounded-2xl border px-4 py-4 text-left transition-colors',
                open
                  ? 'border-primary-200 bg-primary-50/60'
                  : 'border-neutral-border bg-neutral-white hover:bg-neutral-surface/50',
              )}
            >
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                  open
                    ? 'bg-primary-500 text-white'
                    : 'bg-neutral-surface text-neutral-dark',
                )}
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 font-semibold text-neutral-black">
                {faq.question}
              </span>
              <ChevronDown
                className={cn(
                  'size-5 shrink-0 text-neutral-secondary transition-transform',
                  open && 'rotate-180',
                )}
              />
            </button>
            {open ? <FaqAnswerPanel article={faq} /> : null}
          </li>
        )
      })}
    </ul>
  )
})