'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Input } from '@/lib/components/ui/input'
import {
  fullDayLabel,
  PARTY_LIMIT,
  replySchema,
  sideLabel,
  siteCopy,
  type ReplyView,
} from '@/lib/site'
import { sampleSite } from '@/lib/site-mode'
import { useContent } from '@/services/app/_components'
import { useReply } from '@/services/app/state/reply'
import card from './reply.module.css'
import { answered, Sentence, type Answers, type Blank } from './sentence'

const { consent, reply: copy } = siteCopy
const upTo = (last: number, first = 1) =>
  Array.from({ length: last - first + 1 }, (_, index) => first + index)

/** 아직 고르지 않은 첫 빈칸. 다 골랐으면 null. */
function nextBlank({ attending, party, meals }: Answers, askMeals: boolean): Blank | null {
  if (attending === null) return 'attending'
  if (!attending) return null
  if (party === null) return 'party'
  return askMeals && meals === null ? 'meals' : null
}

export function ReplyForm({ sent }: { sent: ReplyView | null }) {
  const { hosts, reply: content } = useContent()
  const { askMeals } = content
  const [answers, setAnswers] = useState<Answers>(
    sent?.attending ? sent : { attending: sent?.attending ?? null, party: null, meals: null },
  )
  /** 다 채운 뒤에도 빈칸을 누르면 그 질문을 다시 연다. */
  const [reopened, setReopened] = useState<Blank | null>(null)
  const [name, setName] = useState(sent?.name ?? '')
  const [side, setSide] = useState<number | null>(sent?.side ?? (hosts.length > 1 ? null : 0))
  const [agreed, setAgreed] = useState(sent !== null)
  const [error, setError] = useState<string | null>(null)
  const reply = useReply((state) => ({
    isSending: state.isSending,
    error: state.error,
    actions: state.actions,
  }))
  const current = reopened ?? nextBlank(answers, askMeals)
  const isDone = nextBlank(answers, askMeals) === null
  const form = useRef<HTMLFormElement>(null)
  const isEdit = sent !== null
  useEffect(() => {
    if (isEdit) form.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [isEdit])

  function choose(change: Partial<Answers>) {
    setAnswers((before) => {
      const after = { ...before, ...change }
      // 오시는 인원보다 식사 인원이 많아지면 식사를 다시 묻는다.
      if (after.meals !== null && after.party !== null && after.meals > after.party)
        after.meals = null
      return after
    })
    setReopened(null)
    setError(null)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = replySchema.safeParse({
      attending: answers.attending,
      party: answers.attending ? answers.party : 0,
      meals: answers.attending && askMeals ? answers.meals : 0,
      side: side ?? undefined,
      name,
      agreed,
    })
    setError(parsed.success ? null : parsed.error.issues[0].message)
    if (parsed.success) await reply.actions.send(parsed.data)
  }

  return (
    <form ref={form} noValidate onSubmit={submit}>
      <Sentence answers={answers} askMeals={askMeals} current={current} onOpen={setReopened} />

      {current ? (
        <fieldset key={current} className={card.choices} data-kind={current}>
          <legend>
            {copy[current === 'attending' ? 'attend' : current].question}
          </legend>
          {current === 'attending'
            ? [true, false].map((value) => (
                <Button
                  key={String(value)}
                  variant="plain"
                  size="none"
                  aria-pressed={answers.attending === value}
                  onClick={() => choose({ attending: value })}
                >
                  {answered.attending(value)}
                </Button>
              ))
            : upTo(current === 'party' ? PARTY_LIMIT : (answers.party ?? 1), current === 'party' ? 1 : 0).map(
                (value) => (
                  <Button
                    key={value}
                    variant="plain"
                    size="none"
                    aria-pressed={answers[current] === value}
                    onClick={() => choose({ [current]: value })}
                  >
                    {current === 'meals' ? answered.meals(value) : answered.people(value)}
                  </Button>
                ),
              )}
        </fieldset>
      ) : null}

      {isDone && !reopened ? (
        <div className={card.sign}>
          {hosts.length > 1 ? (
            <div className={card.sides} role="group" aria-label="어느 쪽 손님인가요?">
              {hosts.map((host, index) => (
                <Button
                  key={host.name}
                  variant="plain"
                  size="none"
                  aria-pressed={side === index}
                  onClick={() => {
                    setSide(index)
                    setError(null)
                  }}
                >
                  {sideLabel(host)}
                </Button>
              ))}
            </div>
          ) : null}
          <label className={card.name}>
            <Input
              bare
              value={name}
              maxLength={20}
              placeholder={sampleSite ? '이름 (가명)' : '이름'}
              aria-label="이름"
              autoComplete={sampleSite ? 'off' : 'name'}
              onChange={(event) => {
                setName(event.target.value)
                setError(null)
              }}
            />
            <span>드림</span>
          </label>
          <label className={card.agree}>
            <Checkbox
              checked={agreed}
              onCheckedChange={(value) => {
                setAgreed(value)
                setError(null)
              }}
            />
            {sampleSite ? '답장 저장에 동의합니다' : consent.label}
          </label>
          {sampleSite ? (
            <p className={card.small}>
              답장은 이 브라우저에만 저장합니다. 신랑·신부에게 보내지 않습니다.
            </p>
          ) : (
            <>
              <dl className={card.consent}>
                {[...consent.rows, [consent.until, fullDayLabel(content.deleteAfter)]].map(
                  ([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ),
                )}
              </dl>
              <p className={card.small}>{consent.note}</p>
            </>
          )}
          {(error ?? reply.error) ? (
            <p role="alert" className={card.error}>
              {error ?? reply.error}
            </p>
          ) : null}
          <Button
            type="submit"
            variant="plain"
            size="none"
            className={card.send}
            disabled={reply.isSending}
          >
            {sampleSite
              ? isEdit ? '수정한 답장 저장하기' : '답장 저장하기'
              : reply.isSending ? '보내는 중…' : isEdit ? '수정한 답장 보내기' : '답장 보내기'}
          </Button>
        </div>
      ) : null}
      {isEdit ? (
        <Button
          variant="plain"
          size="none"
          className={card.textButton}
          onClick={() => reply.actions.edit(false)}
        >
          수정 취소
        </Button>
      ) : null}
    </form>
  )
}
