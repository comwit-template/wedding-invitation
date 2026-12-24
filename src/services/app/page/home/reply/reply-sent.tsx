'use client'

import { useEffect, useRef } from 'react'
import { Button } from '@/lib/components/ui/button'
import { copyText } from '@/lib/copy-text'
import { dayLabel, sideLabel, type ReplyView } from '@/lib/site'
import { sampleSite } from '@/lib/site-mode'
import { useContent } from '@/services/app/_components'
import { useReply } from '@/services/app/state/reply'
import card from './reply.module.css'
import { Sentence } from './sentence'

/** 보낸 답장. 다시 열어도 여기부터 보이고 바로 고칠 수 있다. */
export function ReplySent({ sent, canEdit }: { sent: ReplyView; canEdit: boolean }) {
  const { hosts, reply: content } = useContent()
  const reply = useReply((state) => ({
    token: state.token,
    isFresh: state.isFresh,
    actions: state.actions,
  }))
  const box = useRef<HTMLDivElement>(null)
  const { isFresh } = reply
  useEffect(() => {
    if (!isFresh) return
    box.current?.focus({ preventScroll: true })
    box.current?.scrollIntoView({ block: 'center' })
  }, [isFresh])
  return (
    <div ref={box} tabIndex={-1} className={card.sent} data-fresh={isFresh}>
      <img src="/petal.webp" width={160} height={160} alt="" className={card.petal} />
      <p role="status" className={card.small}>
        {sampleSite ? '이렇게 전해져요' : '답장을 받았어요'}
      </p>
      <Sentence answers={sent} askMeals={content.askMeals} />
      <p className={card.from}>
        {hosts.length > 1 ? `${sideLabel(hosts[sent.side])} ` : ''}
        <strong>{sent.name}</strong> 드림
      </p>
      {canEdit ? (
        <Button
          variant="plain"
          size="none"
          className={card.edit}
          onClick={() => reply.actions.edit(true)}
        >
          답장 고치기
        </Button>
      ) : null}
      <div className={card.links}>
        {canEdit && !sampleSite ? (
          <Button
            variant="plain"
            size="none"
            onClick={() =>
              copyText(
                `${location.origin}${location.pathname}#reply=${reply.token}`,
                '고치는 주소를 복사했어요. 이 주소로는 누구나 고칠 수 있어요.',
              )
            }
          >
            고치는 주소 복사
          </Button>
        ) : null}
        <Button variant="plain" size="none" onClick={() => reply.actions.withdraw()}>
          답장 지우기
        </Button>
      </div>
      <p className={card.small}>
        {sampleSite
          ? '견본 초대장이라 이 브라우저에만 남아 있어요.'
          : `${dayLabel(content.until)}까지 이 휴대폰에서 다시 열어 고칠 수 있어요.`}
      </p>
    </div>
  )
}
