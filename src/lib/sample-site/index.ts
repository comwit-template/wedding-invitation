import { replySchema, type ReplyView } from '@/lib/site'
import type { ReplyAPI } from '@/services/app/api/reply'
import type { SiteAPI } from '@/services/app/api/site'
import { content } from './content'

/** 테스트, 스토리, `pnpm seed:site` 가 함께 쓰는 견본 내용. */
export const sampleData = { content }

export const sampleSiteApi: SiteAPI = {
  find: async () => structuredClone(content),
}

/** 견본 답장은 이 브라우저에만 남기고 아무 데도 보내지 않는다. */
export const SAMPLE_REPLY_KEY = 'site:sample-reply'
const SAMPLE_TOKEN = 'sample'.padEnd(32, '-')
/** 저장을 막은 브라우저나 미리보기 창에서도 보내고 고치는 데까지 볼 수 있게 한 벌 더 들고 있는다. */
let kept: string | null = null

export const sampleReply: ReplyAPI = {
  async send(input) {
    const { agreed: _agreed, ...view } = replySchema.parse(input)
    kept = JSON.stringify(view)
    try {
      localStorage.setItem(SAMPLE_REPLY_KEY, kept)
    } catch {}
    return { token: SAMPLE_TOKEN }
  },
  async find() {
    try {
      kept = localStorage.getItem(SAMPLE_REPLY_KEY) ?? kept
    } catch {}
    return kept ? (JSON.parse(kept) as ReplyView) : null
  },
  async withdraw() {
    kept = null
    try {
      localStorage.removeItem(SAMPLE_REPLY_KEY)
    } catch {}
  },
}
