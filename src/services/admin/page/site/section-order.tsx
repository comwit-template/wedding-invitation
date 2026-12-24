'use client'

import { ArrowDownIcon, ArrowUpIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { Switch } from '@/lib/components/ui/switch'
import { siteCopy, type SiteContent } from '@/lib/site'
import { cn } from '@/lib/utils'

type Sections = SiteContent['sections']

/** 구간을 켜고 끄고 순서를 바꾼다. 첫 장과 맺음말은 언제나 맨 앞과 맨 뒤다. */
export function SectionOrder({
  sections,
  onChange,
}: {
  sections: Sections
  onChange(sections: Sections): void
}) {
  function move(index: number, to: number) {
    const next = [...sections]
    next.splice(to, 0, ...next.splice(index, 1))
    onChange(next)
  }
  return (
    <ol className="divide-y divide-border border-y border-border">
      {sections.map((section, index) => {
        const name = siteCopy.sections[section.kind]
        return (
          <li key={section.kind} className="flex min-h-14 items-center gap-1">
            <Switch
              checked={section.on}
              aria-label={`${name} 보이기`}
              onCheckedChange={(on) =>
                onChange(sections.map((item, i) => (i === index ? { ...item, on } : item)))
              }
            />
            <span
              className={cn('ml-3 mr-auto text-body', !section.on && 'text-muted-foreground')}
            >
              {name}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label={`${name} 위로`}
              disabled={index === 0}
              onClick={() => move(index, index - 1)}
            >
              <ArrowUpIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label={`${name} 아래로`}
              disabled={index === sections.length - 1}
              onClick={() => move(index, index + 1)}
            >
              <ArrowDownIcon />
            </Button>
          </li>
        )
      })}
    </ol>
  )
}
