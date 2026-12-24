import type { Query } from '@comwit/state'
import type { ReplyItem, ReplyList } from '@/services/admin/api/reply'

export type { ReplyItem, ReplySummary } from '@/services/admin/api/reply'

export type ReplyArgs = { attending: boolean | null; page: number }
export type ReplyState = {
  list: Query<ReplyList, ReplyArgs>
  attending: boolean | null
  page: number
  isSaving: boolean
}
export type ReplyActions = {
  filter(attending: boolean | null): void
  setPage(page: number): void
  remove(item: ReplyItem): Promise<void>
  /** 답장 전체를 CSV 파일로 받는다. */
  download(): Promise<void>
}
