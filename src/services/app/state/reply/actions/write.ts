import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { popup } from '@/lib/popup'
import type { ReplyInput } from '@/lib/site'
import { replyApi } from '../../source'
import { reply } from '../model'
import type { ReplyActions } from '../types'

const TOKEN_KEY = 'site:reply-token'
/** 고치는 주소: 초대장 주소 뒤에 `#reply=열쇠`. 샵 뒤는 서버로 가지 않는다. */
const HASH = '#reply='

// 저장을 막은 브라우저에서도 보내고 고치는 일은 되어야 한다.
function readToken(): string | null {
  if (location.hash.startsWith(HASH)) {
    const token = location.hash.slice(HASH.length)
    history.replaceState(history.state, '', location.pathname + location.search)
    keepToken(token)
    return token
  }
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}
function keepToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {}
}

export const writeActions = action<ReplyActions>(({ state }) => {
  class WriteActions {
    private model = state(reply)

    async open() {
      if (this.model.isReady) return
      const token = readToken()
      if (token) {
        try {
          this.model.sent = await replyApi.find(token)
          if (this.model.sent) this.model.token = token
          // 지운 답장의 열쇠는 더 갖고 있지 않는다.
          else keepToken(null)
        } catch {
          // 잠깐 끊긴 것일 수 있으니 열쇠는 남겨 둔다. 다시 열면 찾는다.
        }
      }
      this.model.isReady = true
    }

    edit(on: boolean) {
      this.model.isEditing = on
      this.model.error = null
    }

    async send(input: ReplyInput) {
      if (this.model.isSending) return
      this.model.isSending = true
      this.model.error = null
      try {
        const { token } = await replyApi.send(input, this.model.token)
        const { agreed: _agreed, ...view } = input
        keepToken(token)
        this.model.token = token
        this.model.sent = view
        this.model.isFresh = true
        this.model.isEditing = false
      } catch (error) {
        this.model.error =
          error instanceof Error ? error.message : '답장을 보내지 못했어요. 다시 눌러 주세요.'
      } finally {
        this.model.isSending = false
      }
    }

    async withdraw() {
      const { token } = this.model
      if (!token) return
      const confirmed = await popup.confirm({
        title: '답장을 지울까요?',
        description: '이름과 참석 정보가 모두 지워져요. 다시 보내실 수도 있어요.',
        confirmText: '지우기',
        destructive: true,
      })
      if (!confirmed) return
      try {
        await replyApi.withdraw(token)
      } catch {
        toast.error('지우지 못했어요. 잠시 뒤에 다시 눌러 주세요.')
        return
      }
      keepToken(null)
      this.model.token = null
      this.model.sent = null
      this.model.isEditing = false
    }
  }
  return new WriteActions()
})
