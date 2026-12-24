'use server'

import { kstDateTime } from '@/lib/kst'
import { sideLabel } from '@/lib/site'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth/admin'
import { replyRepository } from '@/server/repository'
import { openSite } from '@/server/site'

const LIMIT = 200
/** 따옴표를 지키고, 이름이 수식으로 실행되지 않게 한다. */
const cell = (value: string | number) => {
  const text = String(value)
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`
}

async function _exportCsv(): Promise<string> {
  await requireAdmin()
  const content = await openSite()
  const rows: (string | number)[][] = [['이름', '쪽', '참석', '인원', '식사', '답장한 때']]
  for (let page = 1; ; page++) {
    const found = await replyRepository.findAll({ attending: null }, { page, limit: LIMIT })
    for (const item of found.items)
      rows.push([
        item.name,
        sideLabel(content?.hosts[item.side]),
        item.attending ? '참석' : '불참',
        item.party,
        item.meals,
        kstDateTime(item.updatedAt).slice(0, -3),
      ])
    if (page >= found.totalPages) break
  }
  return rows.map((row) => row.map(cell).join(',')).join('\r\n')
}

export const exportCsv = createAction(_exportCsv)
