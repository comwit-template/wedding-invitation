'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { dayLabel, isOn, timeLabel, today, type SectionKind } from '@/lib/site'
import { sampleSite } from '@/lib/site-mode'
import { useContent } from '@/services/app/_components'
import { useReply } from '@/services/app/state/reply'
import styles from './home.module.css'

/** 휴대폰에서 첫 장을 넘기면 아래에 남는 줄. 답장 구간에서는 비켜 준다. */
export function Dock({ current }: { current: SectionKind | null }) {
  const content = useContent()
  const reply = useReply((state) => ({ sent: state.sent }))
  const [isPast, setPast] = useState(false)
  useEffect(() => {
    const check = () => setPast(scrollY > innerHeight * 0.7)
    check()
    addEventListener('scroll', check, { passive: true })
    return () => removeEventListener('scroll', check)
  }, [])
  if (!isOn(content, 'reply')) return null
  const isShown = isPast && current !== 'reply'
  const isOpen = sampleSite || today() <= content.reply.until
  return (
    <div className={styles.dock} data-shown={isShown} inert={!isShown}>
      <p>
        {dayLabel(content.event.date)}
        <br />
        {timeLabel(content.event.time)}
      </p>
      {reply.sent || isOpen ? (
        <Link href="#reply">{reply.sent ? '내 답장 보기' : '참석 답장'}</Link>
      ) : null}
    </div>
  )
}
