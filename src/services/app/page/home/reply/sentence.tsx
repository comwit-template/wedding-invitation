'use client'

import { Button } from '@/lib/components/ui/button'
import { siteCopy } from '@/lib/site'
import card from './reply.module.css'

const { attend, party, meals, people } = siteCopy.reply
export type Blank = 'attending' | 'party' | 'meals'
export type Answers = {
  attending: boolean | null
  party: number | null
  meals: number | null
}

export const answered = {
  attending: (value: boolean | null) => (value === null ? null : value ? attend.yes : attend.no),
  people: (value: number | null) => (value === null ? null : `${value}${people}`),
  meals: (value: number | null) =>
    value === null ? null : value ? `${value}${people}` : meals.none,
}

/** 고른 답이 채워지는 답장 문장. `onOpen` 이 없으면 읽기만 한다. */
export function Sentence({
  answers,
  askMeals,
  current,
  onOpen,
}: {
  answers: Answers
  askMeals: boolean
  current?: Blank | null
  onOpen?(blank: Blank): void
}) {
  const alone = answers.party === 1
  const partyEnding = askMeals ? (alone ? party.alone[2] : party.after) : alone ? ' 갈게요' : '이 갈게요'
  const blank = (name: Blank, text: string | null, question: string) =>
    onOpen ? (
      <Button
        variant="plain"
        size="none"
        className={card.blank}
        data-filled={text !== null}
        aria-current={current === name ? 'step' : undefined}
        aria-label={`${question} ${text ?? '아직 안 골랐어요'}`}
        // 앞을 고르지 않고 뒤부터 열 수는 없다.
        disabled={
          (name === 'meals' && answers.party === null) ||
          (name === 'party' && answers.attending === null)
        }
        onClick={() => onOpen(name)}
      >
        {text ?? '\u00a0'}
      </Button>
    ) : (
      <strong>{text}</strong>
    )
  return (
    <div className={card.sentence}>
      <p>
        {attend.before} {blank('attending', answered.attending(answers.attending), attend.question)}
      </p>
      {answers.attending === false ? null : (
        <>
          <p>
            {alone ? party.alone[0] : party.before}{' '}
            <span>
              {blank(
                'party',
                alone ? party.alone[1] : answered.people(answers.party),
                party.question,
              )}
              {partyEnding}
            </span>
          </p>
          {askMeals ? (
            <p>
              {meals.before}{' '}
              <span>
                {blank(
                  'meals',
                  answers.meals === 0 ? meals.decline : answered.meals(answers.meals),
                  meals.question,
                )}
                {answers.meals === 0 ? '' : meals.after}
              </span>
            </p>
          ) : null}
        </>
      )}
    </div>
  )
}
