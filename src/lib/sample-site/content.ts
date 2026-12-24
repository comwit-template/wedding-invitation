import type { ImageAsset } from '@/lib/image'
import type { SiteContent } from '@/lib/site'

/**
 * 견본 내용. 연결하기 전에는 이 파일이 곧 초대장이고, `pnpm seed:site` 가 이 내용을 DB로 옮긴다.
 * 사람, 장소, 날짜는 모두 지어낸 예시이고 사진은 AI로 만들었다(docs/photos.md).
 * 부모님 이름, 연락처, 주소, 계좌는 자리표시다.
 */

/** `public/site/` 의 사진. 목록과 관리자에 쓰는 작은 파일(`-s`)이 함께 있다. */
const photo = (name: string, width: number, height: number): ImageAsset => ({
  url: `/site/${name}.webp`,
  width,
  height,
  thumb: `/site/${name}-s.webp`,
})
const tall = (name: string) => photo(name, 1080, 1440)
const wide = (name: string) => photo(name, 1440, 1080)
const page = (name: string) => photo(name, 1152, 1440)

export const content: SiteContent = {
  hosts: [
    {
      role: '신랑',
      name: '차윤재',
      title: 'Yunjae',
      family: '아버지 ○○○ · 어머니 ○○○',
      relation: '아들',
      phone: '010-0000-0000',
    },
    {
      role: '신부',
      name: '임서하',
      title: 'Seoha',
      family: '아버지 ○○○ · 어머니 ○○○',
      relation: '딸',
      phone: '010-0000-0000',
    },
  ],
  event: { date: '2027-05-22', time: '14:00' },
  cover: { photo: page('cover'), mark: 'Ivory Letter' },
  greeting: {
    title: '봄이 다 가기 전에 결혼합니다',
    body: '일곱 번째 봄을 함께 보내다가\n남은 계절도 같이 보내기로 했습니다.\n\n크게 준비한 것은 없습니다.\n햇볕이 드는 온실에 의자를 놓고\n좋아하는 사람들과\n천천히 밥을 먹으려고 합니다.\n\n그 자리에 꼭 와 주셨으면 해서\n편지를 보냅니다.',
    photo: wide('collar'),
  },
  date: { note: '식은 삼십 분쯤이고, 바로 이어서 식사합니다.' },
  gallery: {
    photos: [
      tall('look-back'),
      wide('table'),
      tall('she'),
      tall('he'),
      wide('garden'),
      tall('step'),
      wide('run'),
      tall('forehead'),
      tall('hands'),
      wide('grass'),
    ],
  },
  place: {
    name: '아이보리 온실',
    hall: '정원 안쪽 유리 온실',
    address: '서울특별시 ○○구 ○○로 00',
    phone: '02-000-0000',
    photo: page('hall'),
    road: wide('path'),
    guides: [
      { label: '지하철', body: '○○역 0번 출구로 나와 돌담을 따라 십 분쯤 걸어요.' },
      { label: '버스', body: '○○ 정류장에서 내리면 길 건너에 나무 문이 보여요.' },
      { label: '주차', body: '온실 뒤에 자리가 있어요. 두 시간까지 무료예요.' },
    ],
  },
  gift: {
    note: '멀리서 마음만 전하고 싶은 분들을 위해 적어 둡니다.',
    photo: page('envelopes'),
    groups: [
      {
        label: '신랑측',
        accounts: [
          { bank: '○○은행', number: '000-0000-000000', holder: '차윤재' },
          { bank: '○○은행', number: '000-0000-000000', holder: '아버지 ○○○' },
        ],
      },
      {
        label: '신부측',
        accounts: [
          { bank: '○○은행', number: '000-0000-000000', holder: '임서하' },
          { bank: '○○은행', number: '000-0000-000000', holder: '어머니 ○○○' },
        ],
      },
    ],
  },
  reply: {
    title: '답장을 기다릴게요',
    note: '세 번만 누르면 답장이 써져요. 사정이 바뀌면 다시 열어 고쳐 주세요.',
    until: '2027-05-08',
    deleteAfter: '2027-06-22',
    askMeals: true,
    photo: page('reading'),
  },
  closing: { body: '바쁜 봄날에 여기까지\n읽어 주셔서 고맙습니다.', photo: tall('away') },
  share: {
    title: '차윤재 · 임서하 결혼합니다',
    description: '5월 22일 토요일 오후 2시, 아이보리 온실',
    image: { url: '/og.png', width: 1200, height: 630 },
  },
  sections: [
    { kind: 'greeting', on: true },
    { kind: 'date', on: true },
    { kind: 'gallery', on: true },
    { kind: 'place', on: true },
    { kind: 'gift', on: true },
    { kind: 'reply', on: true },
  ],
}
