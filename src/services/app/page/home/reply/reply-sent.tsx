'use client'

import { useEffect, useRef } from 'react'
import { Button } from '@/lib/components/ui/button'
import { copyText } from '@/lib/copy-text'
import { fullDayLabel, sideLabel, type ReplyView } from '@/lib/site'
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
        {sampleSite ? '브라우저에 저장했습니다' : '답장을 받았습니다'}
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
          답장 수정하기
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
                '수정 링크를 복사했습니다. 링크를 아는 사람은 누구나 답장을 수정할 수 있습니다.',
              )
            }
          >
            수정 링크 복사
          </Button>
        ) : null}
        <Button variant="plain" size="none" onClick={() => reply.actions.withdraw()}>
          답장 지우기
        </Button>
      </div>
      <p className={card.small}>
        {sampleSite
          ? '신랑·신부에게 답장을 보내지 않았습니다.'
          : canEdit
            ? `${fullDayLabel(content.until)}까지 같은 브라우저에서 답장을 수정할 수 있습니다.`
            : '수정 기한이 지났습니다. 변경 사항은 전화로 알려 주세요.'}
      </p>
    </div>
  )
}
