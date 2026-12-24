/**
 * 날짜는 언제나 `YYYY-MM-DD`, 시간은 `HH:mm` 문자열이고 한국 시간이다.
 * 서버와 브라우저의 시간대가 달라도 같은 글자가 나오도록 Date 에는 UTC 로만 넣는다.
 */
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const

const utc = (date: string) => new Date(`${date}T00:00:00Z`)

export function dayParts(date: string) {
  const at = utc(date)
  return {
    year: at.getUTCFullYear(),
    month: at.getUTCMonth() + 1,
    day: at.getUTCDate(),
    weekday: `${WEEKDAYS[at.getUTCDay()]}요일`,
  }
}

/** 예: 5월 22일 토요일 */
export function dayLabel(date: string) {
  const { month, day, weekday } = dayParts(date)
  return `${month}월 ${day}일 ${weekday}`
}

/** 예: 2027년 6월 22일 */
export function fullDayLabel(date: string) {
  const { year, month, day } = dayParts(date)
  return `${year}년 ${month}월 ${day}일`
}

/** 예: 오후 2시, 오전 11시 30분 */
export function timeLabel(time: string) {
  const [hour, minute] = time.split(':').map(Number)
  return `${hour < 12 ? '오전' : '오후'} ${hour % 12 || 12}시${minute ? ` ${minute}분` : ''}`
}

/** 달력 한 장. 첫 주의 빈칸은 null 이다. */
export function monthCells(date: string): (number | null)[] {
  const { year, month } = dayParts(date)
  const blank = new Date(Date.UTC(year, month - 1, 1)).getUTCDay()
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return [
    ...Array.from({ length: blank }, () => null),
    ...Array.from({ length: last }, (_, index) => index + 1),
  ]
}

export const weekdayInitials = WEEKDAYS

/** 오늘 날짜(한국). */
export function today(now = new Date()) {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)
}
