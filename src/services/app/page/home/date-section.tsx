'use client'

import { dayParts, monthCells, timeLabel, weekdayInitials } from '@/lib/site'
import { useContent } from '@/services/app/_components'
import styles from './home.module.css'

/** 그날 자리에 마른 꽃잎 한 장을 올려 둔 달력. */
export function DateSection() {
  const { event, date } = useContent()
  const { month, day, weekday } = dayParts(event.date)
  return (
    <>
      <h2 className={styles.day}>
        <span>
          {month}.{day}
        </span>
        <small>
          {weekday}
          <br />
          {timeLabel(event.time)}
        </small>
      </h2>
      <div className={styles.month} role="img" aria-label={`${month}월 달력, ${day}일 ${weekday}`}>
        {weekdayInitials.map((initial) => (
          <i key={initial}>{initial}</i>
        ))}
        {monthCells(event.date).map((cell, index) => (
          <span key={index} data-day={cell === day}>
            {cell === day ? <img src="/petal.webp" width={160} height={160} alt="" /> : null}
            {cell}
          </span>
        ))}
      </div>
      {date.note ? <p className={styles.note}>{date.note}</p> : null}
    </>
  )
}
