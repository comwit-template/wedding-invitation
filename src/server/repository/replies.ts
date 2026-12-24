import 'server-only'
import { count, desc, eq, gte, sql } from 'drizzle-orm'
import type { ReplyInput } from '@/lib/site'
import { getDb } from '@/server/db'
import { replies } from '@/server/db/schema'
import { uuid } from './id'
import { toPage, type Pageable, type PageRequest } from './types'

export type Reply = typeof replies.$inferSelect
export type ReplyTotal = { side: number; attending: boolean; replies: number; party: number; meals: number }

/** 최근에 보내거나 고친 순서. */
async function findAll(
  filter: { attending: boolean | null },
  { page, limit }: PageRequest,
): Promise<Pageable<Reply>> {
  const db = await getDb()
  const where = filter.attending === null ? undefined : eq(replies.attending, filter.attending)
  const [items, [{ total }]] = await Promise.all([
    db
      .select()
      .from(replies)
      .where(where)
      .orderBy(desc(replies.updatedAt), desc(replies.id))
      .limit(limit)
      .offset((page - 1) * limit),
    db.select({ total: count() }).from(replies).where(where),
  ])
  return toPage(items, total, { page, limit })
}

/** 어느 쪽 손님인지, 오는지에 따라 답장 수와 인원, 식사를 합친다. */
async function totals(): Promise<ReplyTotal[]> {
  const db = await getDb()
  return db
    .select({
      side: replies.side,
      attending: replies.attending,
      replies: count(),
      party: sql<number>`sum(${replies.party})`.mapWith(Number),
      meals: sql<number>`sum(${replies.meals})`.mapWith(Number),
    })
    .from(replies)
    .groupBy(replies.side, replies.attending)
}

async function findByToken(tokenHash: string): Promise<Reply | null> {
  const db = await getDb()
  const [reply] = await db.select().from(replies).where(eq(replies.tokenHash, tokenHash))
  return reply ?? null
}

/** 장난 답장을 막을 때 센다. */
async function countSince(since: Date): Promise<number> {
  const db = await getDb()
  const [{ total }] = await db
    .select({ total: count() })
    .from(replies)
    .where(gte(replies.createdAt, since))
  return total
}

/** 같은 열쇠로 다시 보내면 고친다. */
async function save(tokenHash: string, { agreed: _agreed, ...input }: ReplyInput): Promise<void> {
  const db = await getDb()
  const now = new Date()
  const values = { ...input, consentedAt: now, updatedAt: now }
  await db
    .insert(replies)
    .values({ id: uuid(), tokenHash, createdAt: now, ...values })
    .onConflictDoUpdate({ target: replies.tokenHash, set: values })
}

async function remove(id: string): Promise<void> {
  const db = await getDb()
  await db.delete(replies).where(eq(replies.id, id))
}

async function removeByToken(tokenHash: string): Promise<void> {
  const db = await getDb()
  await db.delete(replies).where(eq(replies.tokenHash, tokenHash))
}

async function removeAll(): Promise<void> {
  const db = await getDb()
  await db.delete(replies)
}

export const replyRepository = {
  findAll,
  totals,
  findByToken,
  countSince,
  save,
  remove,
  removeByToken,
  removeAll,
}
