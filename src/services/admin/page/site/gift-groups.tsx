'use client'

import { Trash2Icon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import type { SiteContent } from '@/lib/site'
import { TextInput } from './fields'

type Group = SiteContent['gift']['groups'][number]
type Account = Group['accounts'][number]
const blank: Account = { bank: '', number: '', holder: '' }

export function GiftGroups({
  groups,
  onChange,
}: {
  groups: Group[]
  onChange(groups: Group[]): void
}) {
  const replace = (index: number, change: Partial<Group>) =>
    onChange(groups.map((group, i) => (i === index ? { ...group, ...change } : group)))
  return (
    <>
      <div className="divide-y divide-border">
        {groups.map((group, index) => (
          <div key={index} className="space-y-4 py-6 first:pt-0">
            <div className="flex items-end gap-2">
              <TextInput
                label="묶음 이름"
                value={group.label}
                max={12}
                required
                className="max-w-60 flex-1"
                onChange={(label) => replace(index, { label })}
              />
              <Button
                variant="ghost"
                className="text-destructive-strong"
                onClick={() => onChange(groups.filter((_, i) => i !== index))}
              >
                묶음 빼기
              </Button>
            </div>
            {group.accounts.map((account, at) => {
              const change = (part: Partial<Account>) =>
                replace(index, {
                  accounts: group.accounts.map((item, i) => (i === at ? { ...item, ...part } : item)),
                })
              return (
                <div key={at} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_1.6fr_auto]">
                  <TextInput label="받는 분" value={account.holder} max={20} onChange={(holder) => change({ holder })} />
                  <TextInput label="은행" value={account.bank} max={12} onChange={(bank) => change({ bank })} />
                  <TextInput label="계좌번호" value={account.number} max={30} onChange={(number) => change({ number })} />
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`${account.holder || '빈'} 계좌 빼기`}
                    disabled={group.accounts.length === 1}
                    onClick={() =>
                      replace(index, { accounts: group.accounts.filter((_, i) => i !== at) })
                    }
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              )
            })}
            {group.accounts.length < 4 ? (
              <Button
                variant="outline"
                onClick={() => replace(index, { accounts: [...group.accounts, blank] })}
              >
                계좌 추가
              </Button>
            ) : null}
          </div>
        ))}
      </div>
      {groups.length < 4 ? (
        <Button
          variant="outline"
          onClick={() => onChange([...groups, { label: '', accounts: [blank] }])}
        >
          묶음 추가
        </Button>
      ) : null}
    </>
  )
}
