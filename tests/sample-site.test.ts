import { existsSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { sampleData } from '@/lib/sample-site'
import {
  dayLabel,
  hostTitles,
  isOn,
  monthCells,
  replySchema,
  siteContentSchema,
  siteCopy,
  timeLabel,
  today,
} from '@/lib/site'
import { SETUP_PROMPT } from '@/lib/setup-prompt'
import { galleryRows } from '@/services/app/page/home/gallery-rows'
import { samplePhotos } from '../scripts/seed/site'

const { content } = sampleData

it('견본은 관리자 입력 한도를 지키고 사진 파일이 모두 있다', () => {
  expect(siteContentSchema.parse(content)).toEqual(content)
  const files = Object.values(samplePhotos())
  expect(files.length).toBeGreaterThan(0)
  for (const file of files) {
    expect(existsSync(file), file).toBe(true)
    if (file.includes('/site/')) expect(existsSync(file.replace('.webp', '-s.webp')), file).toBe(true)
  }
  expect(hostTitles(content.hosts)).toContain(content.hosts[0].title)
  expect(content.reply.until <= content.event.date).toBe(true)
  expect(content.reply.deleteAfter >= content.event.date).toBe(true)
})

it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
  // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
  for (const file of ['README.md', 'AGENTS.md'])
    expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
  // 작업 화면의 입력칸에 그대로 들어간다.
  expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
  const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
  expect(blanks).toBeGreaterThanOrEqual(5)
  expect(blanks).toBeLessThanOrEqual(8)
})

it('구간은 모두 이름이 있고, 끄거나 순서를 바꿀 수 있지만 빠지거나 겹칠 수는 없다', () => {
  for (const { kind } of content.sections) expect(siteCopy.sections[kind]).toBeTruthy()
  const turned = content.sections.toReversed().map((item) => ({ ...item, on: item.kind !== 'gift' }))
  const parsed = siteContentSchema.parse({ ...content, sections: turned })
  expect(isOn(parsed, 'gift')).toBe(false)
  expect(isOn(parsed, 'reply')).toBe(true)
  const [first, ...rest] = content.sections
  expect(siteContentSchema.safeParse({ ...content, sections: rest }).success).toBe(false)
  expect(
    siteContentSchema.safeParse({ ...content, sections: [first, first, ...rest.slice(1)] }).success,
  ).toBe(false)
})

it('날짜와 시간을 한국말로 쓰고 달력 첫 줄을 맞춘다', () => {
  expect(dayLabel('2027-05-22')).toBe('5월 22일 토요일')
  expect(timeLabel('14:00')).toBe('오후 2시')
  expect(timeLabel('00:30')).toBe('오전 12시 30분')
  expect(timeLabel('11:30')).toBe('오전 11시 30분')
  // 2027년 5월 1일은 토요일이다.
  expect(monthCells('2027-05-22').indexOf(1)).toBe(6)
  expect(monthCells('2028-02-01').at(-1)).toBe(29)
  // 한국 자정을 넘기면 다음 날이다.
  expect(today(new Date('2027-05-08T14:59:59Z'))).toBe('2027-05-08')
  expect(today(new Date('2027-05-08T15:00:00Z'))).toBe('2027-05-09')
})

it('답장은 못 오면 인원과 식사가 0이고, 식사가 인원을 넘을 수 없다', () => {
  const base = { attending: true, party: 2, meals: 2, side: 0, name: ' 김하객 ', agreed: true }
  expect(replySchema.parse(base)).toMatchObject({ name: '김하객', party: 2 })
  expect(replySchema.parse({ ...base, attending: false })).toMatchObject({ party: 0, meals: 0 })
  for (const wrong of [
    { party: 0, meals: 0 },
    { meals: 3 },
    { party: 9 },
    { side: 2 },
    { name: ' ' },
    { agreed: false },
  ])
    expect(replySchema.safeParse({ ...base, ...wrong }).success, JSON.stringify(wrong)).toBe(false)
})

it('사진첩은 어떤 순서로 넣어도 한 장도 빠지지 않는다', () => {
  const tall = { url: '/t.webp', width: 3, height: 4 }
  const wide = { url: '/w.webp', width: 4, height: 3 }
  for (const photos of [[], [tall], [tall, tall, tall], [wide, tall, wide, tall, tall], [wide, wide]])
    expect(
      galleryRows(photos).flatMap((row) => row.photos.map(({ index }) => index)),
    ).toEqual(photos.map((_, index) => index))
})
