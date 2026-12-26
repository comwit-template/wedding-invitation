'use client'

import { dayLabel, dayParts, isOn, siteCopy, timeLabel, today } from '@/lib/site'
import { sampleSite } from '@/lib/site-mode'
import { useReply } from '@/services/app/state/reply'
import { useContent } from '@/services/app/_components'
import styles from './home.module.css'

export function Cover() {
  const content = useContent()
  const { hosts, event, cover, place } = content
  const reply = useReply((state) => ({ sent: state.sent }))
  const canReply = sampleSite || today() <= content.reply.until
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
            {dayParts(event.date).year}년 {dayLabel(event.date)} {timeLabel(event.time)}
          </time>
          <br />
          {place.name}
        </p>
        {isOn(content, 'reply') && (reply.sent || canReply) ? (
          <a className={styles.respond} href="#reply-start">
            {reply.sent ? '내 답장 보기' : siteCopy.reply.action}
          </a>
        ) : null}
      </div>
    </header>
  )
}
