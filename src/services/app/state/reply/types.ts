import type { ReplyInput, ReplyView } from '@/lib/site'

export type ReplyState = {
  /** 이미 보낸 답장. 다시 열면 여기부터 보인다. */
  sent: ReplyView | null
  /** 이 휴대폰에 남은 답장을 찾아봤는지. */
  isReady: boolean
  isEditing: boolean
  /** 방금 보냈는지. 결과를 화면 가운데로 데려온다. */
  isFresh: boolean
  isSending: boolean
  error: string | null
  /** 다른 기기에서도 고칠 수 있는 주소의 열쇠. */
  token: string | null
}
export type ReplyActions = {
  /** 이 휴대폰이나 주소에 남은 열쇠로 답장을 찾는다. */
  open(): Promise<void>
  edit(on: boolean): void
  send(input: ReplyInput): Promise<void>
  withdraw(): Promise<void>
}
