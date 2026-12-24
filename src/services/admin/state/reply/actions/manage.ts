import { action, OnError } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { popup } from '@/lib/popup'
import { reply as api } from '@/services/admin/api/reply'
import { reply } from '../model'
import type { ReplyActions, ReplyItem } from '../types'

const toastError = (error: unknown) =>
  toast.error(error instanceof Error ? error.message : '처리하지 못했어요.')

export const manageActions = action<ReplyActions>(({ state }) => {
  class ManageActions {
    private model = state(reply)

    filter(attending: boolean | null) {
      this.model.attending = attending
      this.model.page = 1
    }
    setPage(page: number) {
      this.model.page = page
    }

    @OnError(toastError)
    async remove(item: ReplyItem) {
      const confirmed = await popup.confirm({
        title: `${item.name} 님의 답장을 지울까요?`,
        description: '인원과 식사 수에서도 빠지고 되돌릴 수 없어요.',
        confirmText: '지우기',
        destructive: true,
      })
      if (!confirmed) return
      this.model.isSaving = true
      try {
        await api.remove(item.id)
        await this.model.list.query({ attending: this.model.attending, page: this.model.page })
        toast.success('답장을 지웠어요.')
      } finally {
        this.model.isSaving = false
      }
    }

    @OnError(toastError)
    async download() {
      this.model.isSaving = true
      try {
        // 엑셀이 한글을 읽도록 맨 앞에 BOM 을 붙인다.
        const file = new Blob(['\uFEFF' + (await api.exportCsv())], { type: 'text/csv' })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(file)
        link.download = '참석 답장.csv'
        link.click()
        URL.revokeObjectURL(link.href)
      } finally {
        this.model.isSaving = false
      }
    }
  }
  return new ManageActions()
})
