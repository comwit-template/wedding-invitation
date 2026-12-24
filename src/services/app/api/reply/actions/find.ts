'use server'

import { replyToken, type ReplyView } from '@/lib/site'
import { createAction } from '@/lib/utils'
import { replyRepository } from '@/server/repository'
import { hashReplyToken } from '@/server/site'

async function _find(token: string): Promise<ReplyView | null> {
  if (!replyToken.safeParse(token).success) return null
  const reply = await replyRepository.findByToken(hashReplyToken(token))
  if (!reply) return null
  const { attending, party, meals, side, name } = reply
  return { attending, party, meals, side, name }
}

export const find = createAction(_find)
