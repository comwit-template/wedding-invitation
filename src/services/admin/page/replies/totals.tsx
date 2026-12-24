'use client'

import { cn } from '@/lib/utils'
import { adminCardRaised } from '@/services/admin/_components'
import type { ReplySummary } from '@/services/admin/state/reply'

/** 식장에 알려 줄 두 숫자를 크게, 어느 쪽 손님인지는 아래에 작게. */
export function Totals({ summary }: { summary: ReplySummary }) {
  const blocks = [
    { label: '오시는 분', key: 'party' as const },
    ...(summary.askMeals ? [{ label: '식사하실 분', key: 'meals' as const }] : []),
  ]
  return (
    <dl className={cn(adminCardRaised, 'grid divide-border max-sm:divide-y sm:grid-cols-2 sm:divide-x')}>
      {blocks.map(({ label, key }) => (
        <div key={key} className="px-6 py-5">
          <dt className="text-body-sm text-muted-foreground">{label}</dt>
          <dd className="mt-2 font-caslon text-[52px] leading-none text-primary-ink">
            {summary[key]}
            <span className="ml-1 font-sans text-body text-foreground">명</span>
          </dd>
          {summary.sides.length ? (
            <dd className="mt-4 flex gap-5 text-body-sm">
              {summary.sides.map((side) => (
                <span key={side.label}>
                  <span className="text-muted-foreground">{side.label}</span> {side[key]}명
                </span>
              ))}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  )
}
