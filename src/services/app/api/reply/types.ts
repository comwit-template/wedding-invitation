import type { ReplyInput, ReplyView } from '@/lib/site'

export interface ReplyAPI {
  /** 답장을 보낸다. 열쇠가 있으면 그 답장을 고친다. 돌려받은 열쇠로 다시 열고 고친다. */
  send: (input: ReplyInput, token: string | null) => Promise<{ token: string }>
  /** 열쇠에 맞는 답장. 지웠거나 없으면 null. */
  find: (token: string) => Promise<ReplyView | null>
  /** 답장과 이름을 완전히 지운다. */
  withdraw: (token: string) => Promise<void>
}
