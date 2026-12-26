'use server'

import { isOn, replySchema, replyToken, today, type ReplyInput } from '@/lib/site'
import { ActionError, createAction } from '@/lib/utils'
import { replyRepository } from '@/server/repository'
import { hashReplyToken, newReplyToken, openSite } from '@/server/site'

const HOUR = 60 * 60 * 1000
/** 단체 대화방에 주소를 올린 직후에도 넉넉하고, 장난으로 채우기에는 모자란 수. */
const NEW_PER_HOUR = 300

async function _send(input: ReplyInput, token: string | null): Promise<{ token: string }> {
  const parsed = replySchema.safeParse(input)
  if (!parsed.success) throw new ActionError('고른 답을 다시 확인해 주세요.')
  const content = await openSite()
  if (!content || !isOn(content, 'reply') || !content.hosts[parsed.data.side])
    throw new ActionError('지금은 답장을 받지 않습니다.')
  if (today() > content.reply.until)
    throw new ActionError('참석 답장을 마감했습니다. 변경 사항은 전화로 알려 주세요.')
  const reply = content.reply.askMeals ? parsed.data : { ...parsed.data, meals: 0 }

  // 가진 열쇠가 실제 답장과 맞을 때만 고친다. 지워진 답장이면 새 열쇠를 준다.
  if (token && replyToken.safeParse(token).success) {
    const hash = hashReplyToken(token)
    if (await replyRepository.findByToken(hash)) {
      await replyRepository.save(hash, reply)
      return { token }
    }
  }
  if ((await replyRepository.countSince(new Date(Date.now() - HOUR))) >= NEW_PER_HOUR)
    throw new ActionError('답장이 한꺼번에 몰렸습니다. 잠시 후 다시 보내 주세요.')
  const created = newReplyToken()
  await replyRepository.save(hashReplyToken(created), reply)
  return { token: created }
}

export const send = createAction(_send)
