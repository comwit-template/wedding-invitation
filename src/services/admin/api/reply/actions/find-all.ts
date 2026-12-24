'use server'

import { kstRelativeTime } from '@/lib/kst'
import { fullDayLabel, sideLabel } from '@/lib/site'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth/admin'
import { replyRepository, type PageRequest } from '@/server/repository'
import { openSite } from '@/server/site'
import type { ReplyFilter, ReplyList } from '../types'

async function _findAll(filter: ReplyFilter, pageable: PageRequest): Promise<ReplyList> {
  await requireAdmin()
  const content = await openSite()
  if (!content) throw new ActionError('초대장 내용을 아직 옮기지 않았어요.')
  const [found, totals] = await Promise.all([
    replyRepository.findAll(filter, pageable),
    replyRepository.totals(),
  ])
  const coming = totals.filter((row) => row.attending)
  const sum = (key: 'party' | 'meals' | 'replies', rows = coming) =>
    rows.reduce((total, row) => total + row[key], 0)
  return {
    ...found,
    items: found.items.map((item) => ({
      id: item.id,
      name: item.name,
      sideLabel: sideLabel(content.hosts[item.side]),
      attending: item.attending,
      party: item.party,
      meals: item.meals,
      updatedLabel: kstRelativeTime(item.updatedAt),
    })),
    summary: {
      party: sum('party'),
      meals: sum('meals'),
      coming: sum('replies'),
      declined: sum('replies', totals.filter((row) => !row.attending)),
      askMeals: content.reply.askMeals,
      sides:
        content.hosts.length > 1
          ? content.hosts.map((host, side) => {
              const rows = coming.filter((row) => row.side === side)
              return { label: sideLabel(host), party: sum('party', rows), meals: sum('meals', rows) }
            })
          : [],
      until: fullDayLabel(content.reply.until),
      deleteAfter: fullDayLabel(content.reply.deleteAfter),
    },
  }
}

export const findAll = createAction(_findAll)
