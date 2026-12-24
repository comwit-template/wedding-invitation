/**
 * 행사마다 달라지는 낱말. 돌잔치, 팝업, 콘퍼런스처럼 다른 초대장으로 만들 때 이 파일과
 * `src/lib/sample-site/content.ts` 를 바꾼다. 이름, 날짜, 장소처럼 관리자에서 고치는 내용은 여기에 두지 않는다.
 */
export const siteCopy = {
  /** 구간 이름. PC 오른쪽 차례와 관리자에 나온다. */
  sections: {
    greeting: '인사말',
    date: '날짜',
    gallery: '사진',
    place: '오시는 길',
    gift: '마음 전하실 곳',
    reply: '참석 답장',
  },
  /** 두 사람 뒤에 붙는 말. 예: 신랑측 */
  sideSuffix: '측',
  reply: {
    /** 답장 문장. 빈칸을 누르면 고를 수 있는 답이 나온다. */
    attend: { before: '그날', yes: '꼭 갈게요', no: '마음만 보낼게요', question: '오실 수 있나요?' },
    party: {
      before: '저까지',
      after: '이 가고',
      /** 한 명일 때는 문장을 바꾼다. */
      alone: ['저', '혼자', ' 가고'],
      question: '함께 오시는 분까지 몇 분인가요?',
    },
    meals: {
      before: '식사는',
      after: '이 할게요',
      none: '괜찮아요',
      question: '식사하실 분은 몇 분인가요?',
    },
    people: '명',
  },
  /** 개인정보 동의. 지우는 날짜는 관리자에서 정한 날이 나온다. */
  consent: {
    label: '개인정보 수집에 동의합니다',
    rows: [
      ['받는 정보', '이름, 참석 여부, 인원, 식사 인원'],
      ['쓰는 곳', '자리와 식사 준비'],
    ],
    until: '지우는 날',
    note: '동의하지 않으셔도 됩니다. 그때는 전화로 알려 주세요.',
  },
} as const
