import { z } from 'zod'
import { siteCopy } from './copy'

export { siteCopy } from './copy'
export * from './day'

/** 초대장 화면, 관리자, 견본, DB가 함께 쓰는 내용의 모양과 입력 한도. */

const line = (max: number) =>
  z
    .string()
    .trim()
    .min(1, '비어 있는 칸이 있어요.')
    .max(max, `${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const phone = z.union([
  z.literal(''),
  z.string().regex(/^[0-9-]{8,20}$/, '전화번호는 숫자와 -만 쓸 수 있어요.'),
])
const day = z.iso.date('날짜를 골라 주세요.')

export const photoSchema = z.object({
  url: z.string().max(500).regex(/^(https:\/\/|\/[^/])/, '사진 주소가 올바르지 않아요.'),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).regex(/^(https:\/\/|\/[^/])/).optional(),
})

export const sectionKinds = ['greeting', 'date', 'gallery', 'place', 'gift', 'reply'] as const
export type SectionKind = (typeof sectionKinds)[number]

const hostSchema = z.object({
  /** 신랑, 신부. 비우면 이름만 나온다. */
  role: optional(8),
  name: line(20),
  /** 첫 장에 크게 나오는 이름. 한글로 적어도 된다. */
  title: line(16),
  /** 부모님 이름과 사이. 예: 아버지 ○○○ · 어머니 ○○○ / 아들 */
  family: optional(60),
  relation: optional(8),
  phone,
})
export type Host = z.infer<typeof hostSchema>

export const siteContentSchema = z.object({
  hosts: z.array(hostSchema).min(1).max(2),
  event: z.object({
    date: day,
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, '시간을 골라 주세요.'),
  }),
  cover: z.object({
    photo: photoSchema,
    /** 맨 위와 맨 아래에 작게 찍히는 이름. 비우면 나오지 않는다. */
    mark: optional(24),
  }),
  greeting: z.object({ title: line(40), body: line(600), photo: photoSchema.nullable() }),
  date: z.object({ note: optional(120) }),
  gallery: z.object({ photos: z.array(photoSchema).max(30, '사진은 30장까지 넣을 수 있어요.') }),
  place: z.object({
    name: line(30),
    hall: optional(30),
    address: line(100),
    phone,
    /** 세로 사진. PC에서는 왼쪽에 크게 나온다. */
    photo: photoSchema.nullable(),
    /** 들어오는 길을 알아볼 수 있는 가로 사진. */
    road: photoSchema.nullable(),
    guides: z.array(z.object({ label: line(12), body: line(160) })).max(6),
  }),
  gift: z.object({
    note: line(200),
    photo: photoSchema.nullable(),
    groups: z
      .array(
        z.object({
          label: line(12),
          accounts: z
            .array(z.object({ bank: line(12), number: line(30), holder: line(20) }))
            .min(1)
            .max(4),
        }),
      )
      .max(4),
  }),
  reply: z.object({
    title: line(40),
    note: optional(160),
    /** 이날까지 답장을 받고 고칠 수 있다. */
    until: day,
    /** 이날이 지나면 하객 답장을 모두 지운다. */
    deleteAfter: day,
    askMeals: z.boolean(),
    photo: photoSchema.nullable(),
  }),
  closing: z.object({ body: line(200), photo: photoSchema.nullable() }),
  /** 메신저에 보낼 때 나오는 제목, 설명, 사진(1200×630). */
  share: z.object({ title: line(40), description: line(80), image: photoSchema }),
  /** 보이는 순서. 끈 구간은 나오지 않는다. */
  sections: z
    .array(z.object({ kind: z.enum(sectionKinds), on: z.boolean() }))
    .length(sectionKinds.length)
    .refine((list) => new Set(list.map(({ kind }) => kind)).size === list.length, '구간이 겹쳐요.'),
})
export type SiteContent = z.infer<typeof siteContentSchema>
export type Photo = z.infer<typeof photoSchema>

export const isOn = (content: SiteContent, kind: SectionKind) =>
  content.sections.some((section) => section.kind === kind && section.on)

/** 예: 윤재 & 서하 */
export const hostTitles = (hosts: Host[]) => hosts.map(({ title }) => title).join(' & ')
/** 예: 신랑 측. 한 사람이면 고를 필요가 없다. */
export const sideLabel = (host: Host | undefined) =>
  host ? (host.role || host.name) + siteCopy.sideSuffix : ''

export const uploadType = z.enum(['image/webp', 'image/jpeg'])
export type UploadType = z.infer<typeof uploadType>

export const PARTY_LIMIT = 8

/** 하객의 답장. 못 오는 답이면 인원과 식사는 0으로 맞춘다. */
export const replySchema = z
  .object({
    attending: z.boolean('오실 수 있는지 골라 주세요.'),
    party: z.number('본인을 포함한 참석 인원을 선택해 주세요.').int().min(0).max(PARTY_LIMIT),
    meals: z.number('식사 인원을 선택해 주세요.').int().min(0).max(PARTY_LIMIT),
    /** 초대한 사람의 차례(0, 1). */
    side: z.number('초대한 쪽을 선택해 주세요.').int().min(0).max(1),
    name: z.string().trim().min(1, '이름을 적어 주세요.').max(20, '20자까지 쓸 수 있어요.'),
    agreed: z.literal(true, '답장을 남기려면 동의가 필요합니다.'),
  })
  .transform((reply) => (reply.attending ? reply : { ...reply, party: 0, meals: 0 }))
  .refine((reply) => !reply.attending || reply.party > 0, {
    path: ['party'],
    message: '본인을 포함한 참석 인원을 선택해 주세요.',
  })
  .refine((reply) => reply.meals <= reply.party, {
    path: ['meals'],
    message: '식사 인원은 참석 인원을 넘을 수 없습니다.',
  })
export type ReplyInput = z.infer<typeof replySchema>
/** 다시 열었을 때 보여 주는 답장. */
export type ReplyView = Omit<ReplyInput, 'agreed'>

/** 고치는 열쇠. 답장을 보낸 사람만 갖고 있다. */
export const replyToken = z.string().regex(/^[A-Za-z0-9_-]{32,64}$/)
