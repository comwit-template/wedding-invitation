import { keepPreviousData, model, query } from '@comwit/state'
import { reply as api, type ReplyList } from '@/services/admin/api/reply'
import type { ReplyArgs, ReplyState } from './types'

const LIMIT = 30

export const reply = model<ReplyState>({
  list: query<ReplyList, ReplyArgs>({
    initialData: {
      items: [],
      total: 0,
      page: 1,
      limit: LIMIT,
      totalPages: 0,
      summary: {
        party: 0,
        meals: 0,
        coming: 0,
        declined: 0,
        askMeals: true,
        sides: [],
        until: '',
        deleteAfter: '',
      },
    },
    queryFn: ({ attending, page }) => api.findAll({ attending }, { page, limit: LIMIT }),
    placeholderData: keepPreviousData,
  }),
  attending: null,
  page: 1,
  isSaving: false,
})
