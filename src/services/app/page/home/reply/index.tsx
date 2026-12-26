'use client'

import { useEffect } from 'react'
import { fullDayLabel, today } from '@/lib/site'
import { sampleSite } from '@/lib/site-mode'
import { Picture, SectionTitle, useContent } from '@/services/app/_components'
import { useReply } from '@/services/app/state/reply'
import styles from '../home.module.css'
import card from './reply.module.css'
import { ReplyForm } from './reply-form'
import { ReplySent } from './reply-sent'

/** 답장 카드. 이미 보냈으면 보낸 답장부터 보인다. */
export function ReplySection() {
  const { reply: content } = useContent()
  const reply = useReply((state) => ({
    sent: state.sent,
    isReady: state.isReady,
    isEditing: state.isEditing,
    actions: state.actions,
  }))
  const { open } = reply.actions
  useEffect(() => {
    void open()
  }, [open])
  // 견본은 날짜가 지나도 답장을 써 볼 수 있다.
  const isOpen = sampleSite || today() <= content.until
  const showsSent = reply.sent !== null && !reply.isEditing
  return (
    <>
      {content.photo ? (
        <Picture photo={content.photo} alt="" className={styles.scene} />
      ) : null}
      <div id="reply-start" className={card.start}>
        <SectionTitle>{showsSent ? '내 답장' : isOpen ? content.title : '참석 답장 마감'}</SectionTitle>
        {isOpen && !showsSent ? (
          <>
            {content.note ? <p className={styles.body}>{content.note}</p> : null}
            {today() <= content.until ? (
              <p className={card.small}>
                {fullDayLabel(content.until)}까지 같은 브라우저에서 답장을 수정할 수 있습니다.
              </p>
            ) : null}
          </>
        ) : null}
      </div>
      <div className={card.card} aria-busy={!reply.isReady}>
        {showsSent ? (
          <ReplySent sent={reply.sent!} canEdit={isOpen} />
        ) : isOpen ? (
          // 답장을 찾은 뒤에는 그 내용으로 다시 시작한다.
          <ReplyForm key={reply.isEditing ? 'edit' : 'new'} sent={reply.sent} />
        ) : (
          <p className={card.closed}>
            {fullDayLabel(content.until)}에 참석 답장을 마감했습니다.
            <br />
            변경 사항은 전화로 알려 주세요.
          </p>
        )}
      </div>
    </>
  )
}
