'use server'

import { replyToken } from '@/lib/site'
import { createAction } from '@/lib/utils'
import { replyRepository } from '@/server/repository'
import { hashReplyToken } from '@/server/site'

async function _withdraw(token: string): Promise<void> {
  if (replyToken.safeParse(token).success)
    await replyRepository.removeByToken(hashReplyToken(token))
}

export const withdraw = createAction(_withdraw)
