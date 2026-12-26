import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { ReplyInput } from '@/lib/site'
import type { Database } from '@/server/db'
import { openLocalDb } from './local-db'

const context = vi.hoisted(() => ({ db: null as Database | null, admin: true }))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))
vi.mock('@/server/auth/admin', () => ({
  requireAdmin: async () => {
    if (!context.admin) throw new Error('관리자 로그인이 필요합니다.')
  },
}))
vi.mock('@/server/storage', () => ({ createPresignedUploadUrl: vi.fn() }))

import { sampleData } from '@/lib/sample-site'
import { replies } from '@/server/db/schema'
import { replyRepository, siteRepository } from '@/server/repository'
import { media } from '@/services/admin/api/media'
import { reply as adminReply } from '@/services/admin/api/reply'
import { site as adminSite } from '@/services/admin/api/site'
import { reply } from '@/services/app/api/reply'
import { site } from '@/services/app/api/site'

const { content } = sampleData
const input: ReplyInput = {
  attending: true, party: 3, meals: 2, side: 0, name: '김하객', agreed: true,
}
const page = { page: 1, limit: 30 }
const list = () => adminReply.findAll({ attending: null }, page)
let close: () => void
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-04-01T03:00:00Z') })
  const local = await openLocalDb()
  context.db = local.db
  context.admin = true
  close = local.close
  await siteRepository.save(content)
})
afterEach(() => {
  close()
  vi.useRealTimers()
})

it('답장을 보내고, 다시 열어 고치고, 지울 수 있다', async () => {
  const { token } = await reply.send(input, null)
  const { agreed: _agreed, ...view } = input
  expect(await reply.find(token)).toEqual(view)

  expect(await reply.send({ ...input, party: 1, meals: 1 }, token)).toEqual({ token })
  expect(await reply.find(token)).toMatchObject({ party: 1, meals: 1 })
  expect((await list()).total).toBe(1)

  await reply.withdraw(token)
  expect(await reply.find(token)).toBeNull()
  expect((await list()).total).toBe(0)
})

it('열쇠를 DB에 그대로 두지 않고, 모르는 열쇠로는 볼 수도 고칠 수도 없다', async () => {
  const { token } = await reply.send(input, null)
  expect(JSON.stringify(await context.db!.select().from(replies))).not.toContain(token)
  const guess = 'x'.repeat(32)
  expect(await reply.find(guess)).toBeNull()
  expect(await reply.find("' or 1=1")).toBeNull()
  // 지워진 답장의 열쇠로 보내면 새 답장이 된다.
  const second = await reply.send({ ...input, name: '이하객' }, guess)
  expect(second.token).not.toBe(guess)
  expect((await list()).total).toBe(2)
})

it('관리자에서 오는 사람만 인원과 식사를 합친다', async () => {
  await reply.send(input, null)
  await reply.send({ ...input, side: 1, party: 2, meals: 2, name: '이하객' }, null)
  await reply.send({ ...input, side: 1, attending: false, party: 4, meals: 4, name: '박하객' }, null)
  const { summary, items } = await list()
  expect(summary).toMatchObject({ party: 5, meals: 4, coming: 2, declined: 1 })
  expect(summary.sides).toEqual([
    { label: '신랑 측', party: 3, meals: 2 },
    { label: '신부 측', party: 2, meals: 2 },
  ])
  expect(items.find(({ name }) => name === '박하객')).toMatchObject({ party: 0, meals: 0 })
  expect((await adminReply.findAll({ attending: false }, page)).total).toBe(1)
})

it('엑셀 파일에 모두 들어가고 이름이 수식으로 실행되지 않는다', async () => {
  await reply.send({ ...input, name: '=1+1' }, null)
  await reply.send({ ...input, name: '"따옴표"' }, null)
  const csv = await adminReply.exportCsv()
  expect(csv.split('\r\n')).toHaveLength(3)
  expect(csv).toContain(`"'=1+1"`)
  expect(csv).toContain('"""따옴표"""')
})

it('마감이 지나거나 구간을 끄면 받지 않는다', async () => {
  const { token } = await reply.send(input, null)
  vi.setSystemTime(new Date('2027-05-08T14:59:00Z'))
  await reply.send({ ...input, party: 2, meals: 2 }, token)
  vi.setSystemTime(new Date('2027-05-08T15:00:00Z'))
  await expect(reply.send(input, token)).rejects.toThrow('마감했습니다')
  expect(await reply.find(token)).toMatchObject({ party: 2 })

  vi.setSystemTime(new Date('2027-04-01T03:00:00Z'))
  await siteRepository.save({
    ...content,
    sections: content.sections.map((item) => (item.kind === 'reply' ? { ...item, on: false } : item)),
  })
  await expect(reply.send(input, null)).rejects.toThrow('받지 않습니다')
})

it('지우기로 약속한 날이 지나면 초대장을 열 때 하객 정보가 모두 사라진다', async () => {
  await reply.send(input, null)
  vi.setSystemTime(new Date('2027-06-22T14:59:00Z'))
  await site.find()
  expect((await replyRepository.totals()).length).toBe(1)
  vi.setSystemTime(new Date('2027-06-22T15:00:00Z'))
  await site.find()
  expect(await replyRepository.totals()).toEqual([])
})

it('잘못된 답과 한꺼번에 몰리는 장난 답장을 막는다', async () => {
  for (const wrong of [{ agreed: false }, { party: 0 }, { meals: 8 }, { name: '' }, { side: 5 }])
    await expect(reply.send({ ...input, ...wrong } as ReplyInput, null)).rejects.toThrow('다시 확인')
  const { token } = await reply.send(input, null)
  vi.spyOn(replyRepository, 'countSince').mockResolvedValue(300)
  await expect(reply.send(input, null)).rejects.toThrow('몰렸습니다')
  // 이미 보낸 사람은 그때도 고칠 수 있다.
  await reply.send({ ...input, party: 2 }, token)
})

it('로그인하지 않으면 관리자 API가 모두 막힌다', async () => {
  const { token } = await reply.send(input, null)
  const id = (await list()).items[0].id
  context.admin = false
  for (const call of [
    () => list(),
    () => adminReply.remove(id),
    () => adminReply.exportCsv(),
    () => adminSite.find(),
    () => adminSite.save(content),
    () => media.prepare('image/webp'),
  ])
    await expect(call()).rejects.toThrow('관리자 로그인')
  expect(await reply.find(token)).not.toBeNull()
})
