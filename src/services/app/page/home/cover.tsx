'use client'

import { dayLabel, dayParts, timeLabel } from '@/lib/site'
import { useContent } from '@/services/app/_components'
import styles from './home.module.css'

export function Cover() {
  const { hosts, event, cover, place } = useContent()
  return (
    <header className={styles.cover}>
      <p className={styles.mark}>{cover.mark}</p>
      <div className={styles.coverPhoto}>
        <img
          src={cover.photo.url}
          width={cover.photo.width}
          height={cover.photo.height}
          alt={`${hosts.map(({ name }) => name).join(', ')} 사진`}
          fetchPriority="high"
        />
      </div>
      <div className={styles.coverText}>
        <p className={styles.names}>
          <span>{hosts[0].title}</span>
          {hosts[1] ? (
            <span>
              <i>&amp;</i> {hosts[1].title}
            </span>
          ) : null}
        </p>
        <p className={styles.when}>
          <time dateTime={`${event.date}T${event.time}+09:00`}>
            {dayParts(event.date).year}년 {dayLabel(event.date)}
            <br />
            {timeLabel(event.time)}
          </time>
          , {place.name}
        </p>
      </div>
    </header>
  )
}
