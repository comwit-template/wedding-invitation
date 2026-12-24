/**
 * Drizzle ORM Schema
 *
 * This file is loaded by both the app and drizzle-kit. Do not import
 * server-only here; repository modules remain server-only boundaries.
 */
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import type { SiteContent } from '@/lib/site'

export * from './plugin/auth/admin-schema'

/** 초대장 내용. 한 줄만 있고 id 는 언제나 'main' 이다. */
export const siteProfile = sqliteTable('site_profile', {
  id: text('id').primaryKey(),
  eventDate: text('event_date').notNull(),
  /** 구간, 문구, 사진까지 화면에 나오는 모든 것. */
  content: text('content', { mode: 'json' }).$type<SiteContent>().notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
})

/** 하객의 답장. 개인정보라서 지울 때는 행을 완전히 지운다. */
export const replies = sqliteTable(
  'replies',
  {
    id: text('id').primaryKey(),
    /** 고치는 열쇠의 SHA-256. 열쇠 자체는 보낸 사람의 휴대폰에만 있다. */
    tokenHash: text('token_hash').notNull().unique(),
    name: text('name').notNull(),
    /** 초대한 사람의 차례(0, 1). */
    side: integer('side').notNull(),
    attending: integer('attending', { mode: 'boolean' }).notNull(),
    party: integer('party').notNull(),
    meals: integer('meals').notNull(),
    consentedAt: integer('consented_at', { mode: 'timestamp_ms' }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [
    index('replies_attending_idx').on(t.attending, t.updatedAt),
    index('replies_updated_idx').on(t.updatedAt),
    index('replies_created_idx').on(t.createdAt),
  ],
)
