import { model } from '@comwit/state'
import type { ReplyState } from './types'

export const reply = model<ReplyState>({
  sent: null,
  isReady: false,
  isEditing: false,
  isFresh: false,
  isSending: false,
  error: null,
  token: null,
})
