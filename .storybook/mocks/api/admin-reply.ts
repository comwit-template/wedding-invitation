import { fn } from 'storybook/test'
import { sampleData } from '../../../src/lib/sample-site'
import { fullDayLabel, sideLabel } from '../../../src/lib/site'
import type { AdminReplyAPI, ReplyItem } from '../../../src/services/admin/api/reply'

const { hosts, reply: settings } = sampleData.content

// 모두 지어낸 이름이다.
const row = (
  id: number, name: string, side: number, party: number, meals: number, updatedLabel: string,
): ReplyItem & { side: number } => ({
  id: String(id), name, side, party, meals, updatedLabel,
  attending: party > 0,
  sideLabel: sideLabel(hosts[side % hosts.length]),
})
const samples = () => [
  row(1, '한지우', 1, 2, 2, '8분 전'),
  row(2, '오도윤', 0, 4, 3, '1시간 전'),
  row(3, '배수안', 1, 1, 1, '3시간 전'),
  row(4, '정하람', 0, 0, 0, '어제'),
  row(5, '윤이든', 0, 2, 2, '어제'),
  row(6, '서다온', 1, 3, 3, '2일 전'),
  row(7, '남기율', 0, 1, 0, '2일 전'),
  row(8, '고은재', 1, 5, 4, '3일 전'),
  row(9, '류가온', 0, 2, 2, '4일 전'),
  row(10, '문시아', 1, 0, 0, '5일 전'),
]
let rows = samples()

export const reply = {
  findAll: fn<AdminReplyAPI['findAll']>(),
  remove: fn<AdminReplyAPI['remove']>(),
  exportCsv: fn<AdminReplyAPI['exportCsv']>(async () => '"이름"'),
} satisfies AdminReplyAPI

export function resetReplies(initial = samples()) {
  rows = initial
  const sum = (key: 'party' | 'meals', list = rows) => list.reduce((total, item) => total + item[key], 0)
  reply.findAll.mockReset().mockImplementation(async ({ attending }, { page, limit }) => {
    const items = rows.filter((item) => attending === null || item.attending === attending)
    return {
      items: items.map(({ side: _side, ...item }) => item),
      total: items.length,
      page,
      limit,
      totalPages: Math.ceil(items.length / limit),
      summary: {
        party: sum('party'),
        meals: sum('meals'),
        coming: rows.filter((item) => item.attending).length,
        declined: rows.filter((item) => !item.attending).length,
        askMeals: settings.askMeals,
        sides: hosts.length > 1
          ? hosts.map((host, side) => {
              const list = rows.filter((item) => item.side === side)
              return { label: sideLabel(host), party: sum('party', list), meals: sum('meals', list) }
            })
          : [],
        until: fullDayLabel(settings.until),
        deleteAfter: fullDayLabel(settings.deleteAfter),
      },
    }
  })
  reply.remove.mockReset().mockImplementation(async (id) => {
    rows = rows.filter((item) => item.id !== id)
  })
}
