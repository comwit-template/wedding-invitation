'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth/admin'
import { replyRepository } from '@/server/repository'

async function _remove(id: string): Promise<void> {
  await requireAdmin()
  await replyRepository.remove(id)
}

export const remove = createAction(_remove)
