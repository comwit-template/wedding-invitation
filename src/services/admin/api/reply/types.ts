import type { Pageable, PageRequest } from '@/server/repository/types'

export interface AdminReplyAPI {
  findAll: (filter: ReplyFilter, pageable: PageRequest) => Promise<ReplyList>
  /** 답장과 이름을 완전히 지운다. */
  remove: (id: string) => Promise<void>
  /** 엑셀에서 바로 열리는 CSV. 모든 답장이 들어간다. */
  exportCsv: () => Promise<string>
}

export type ReplyFilter = { attending: boolean | null }
export type ReplyItem = {
  id: string
  name: string
  /** 신랑측 */
  sideLabel: string
  attending: boolean
  party: number
  meals: number
  /** 3시간 전 */
  updatedLabel: string
}
export type ReplyTally = { label: string; party: number; meals: number }
export type ReplySummary = {
  party: number
  meals: number
  coming: number
  declined: number
  askMeals: boolean
  /** 어느 쪽 손님인지에 따라 나눈 수. */
  sides: ReplyTally[]
  /** 답장을 받는 마지막 날과 모두 지우는 날. */
  until: string
  deleteAfter: string
}
export type ReplyList = Pageable<ReplyItem> & { summary: ReplySummary }
