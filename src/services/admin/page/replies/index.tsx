'use client'

import { DownloadIcon, Trash2Icon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { EmptyState } from '@/lib/components/ui/empty-state'
import { Pager } from '@/lib/components/ui/pager'
import { SegmentedControl } from '@/lib/components/ui/segmented-control'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { adminCardRaised, AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminReply } from '@/services/admin/state/reply'
import { Totals } from './totals'

export default function Replies() {
  const reply = useAdminReply((state) => ({
    list: state.list.load({ attending: state.attending, page: state.page }),
    attending: state.attending,
    isSaving: state.isSaving,
    actions: state.actions,
  }))
  const { items, summary, page, totalPages } = reply.list.data
  if (reply.list.isLoading)
    return (
      <AdminPage>
        <Skeleton className="h-[560px] w-full rounded-card" />
      </AdminPage>
    )
  if (reply.list.isError)
    return (
      <AdminPage>
        <EmptyState
          title="답장을 불러오지 못했어요"
          description="잠시 뒤에 새로고침해 주세요."
        />
      </AdminPage>
    )
  return (
    <AdminPage>
      <AdminPageHeader
        title="참석 답장"
        description={`${summary.until}까지 받고, ${summary.deleteAfter}이 지나면 모두 지워요.`}
        action={
          <Button
            variant="outline"
            size="lg"
            disabled={reply.isSaving || summary.coming + summary.declined === 0}
            onClick={() => reply.actions.download()}
          >
            <DownloadIcon />
            엑셀로 받기
          </Button>
        }
      />
      <Totals summary={summary} />
      <SegmentedControl<'coming' | 'declined' | null>
        aria-label="답장 고르기"
        value={reply.attending === null ? null : reply.attending ? 'coming' : 'declined'}
        onValueChange={(value) => reply.actions.filter(value === null ? null : value === 'coming')}
        options={[
          { label: '전체', value: null, count: summary.coming + summary.declined },
          { label: '참석', value: 'coming', count: summary.coming },
          { label: '불참', value: 'declined', count: summary.declined },
        ]}
      />
      {items.length ? (
        <ul
          className={cn(adminCardRaised, 'divide-y divide-border overflow-hidden')}
          aria-busy={reply.list.isFetching}
        >
          {items.map((item) => (
            <li
              key={item.id}
              className="grid grid-cols-[1fr_auto_auto] items-center gap-x-4 py-2.5 pr-2 pl-4 text-body-sm sm:grid-cols-[1.2fr_1fr_1.6fr_96px_auto] sm:pl-6"
            >
              <span className="text-body font-semibold">{item.name}</span>
              <span className="text-muted-foreground max-sm:col-start-1 max-sm:row-start-2">
                {item.sideLabel}
              </span>
              <span
                className={cn(
                  'max-sm:col-start-2 max-sm:row-span-2 max-sm:row-start-1 max-sm:text-right',
                  !item.attending && 'text-muted-foreground',
                )}
              >
                {item.attending
                  ? `${item.party}명${summary.askMeals ? `, 식사 ${item.meals}명` : ''}`
                  : '못 와요'}
              </span>
              <span className="text-right text-label text-muted-foreground max-sm:hidden">
                {item.updatedLabel}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="size-11 text-muted-foreground max-sm:col-start-3 max-sm:row-span-2 max-sm:row-start-1"
                aria-label={`${item.name} 답장 지우기`}
                disabled={reply.isSaving}
                onClick={() => reply.actions.remove(item)}
              >
                <Trash2Icon />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title={reply.attending === null ? '아직 도착한 답장이 없어요' : '이 답장은 아직 없어요'}
        />
      )}
      <Pager page={page} totalPages={totalPages} onChange={reply.actions.setPage} />
    </AdminPage>
  )
}
