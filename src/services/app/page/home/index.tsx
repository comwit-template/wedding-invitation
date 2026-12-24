'use client'

import { hostTitles, type SectionKind } from '@/lib/site'
import { useContent } from '@/services/app/_components'
import { Closing } from './closing'
import { Cover } from './cover'
import { DateSection } from './date-section'
import { Dock } from './dock'
import { GallerySection } from './gallery-section'
import { GiftSection } from './gift-section'
import { GreetingSection } from './greeting-section'
import styles from './home.module.css'
import { PlaceSection } from './place-section'
import { ReplySection } from './reply'
import { SectionIndex } from './section-index'
import { Stage } from './stage'
import { useSectionInView } from './use-section-in-view'

/** 구간을 더할 때는 `src/lib/site` 의 이름과 이 표에 한 줄씩 넣는다. 순서와 켜고 끄기는 내용이 정한다. */
const SECTIONS: Record<SectionKind, React.ComponentType> = {
  greeting: GreetingSection,
  date: DateSection,
  gallery: GallerySection,
  place: PlaceSection,
  gift: GiftSection,
  reply: ReplySection,
}

export default function HomePage() {
  const content = useContent()
  const kinds = content.sections.filter(({ on }) => on).map(({ kind }) => kind)
  const current = useSectionInView(kinds)
  return (
    <main className={styles.page} id="top">
      <h1 className="sr-only">
        {content.share.title}. {hostTitles(content.hosts)}
      </h1>
      <Stage current={current} />
      <div className={styles.letter}>
        <Cover />
        {kinds.map((kind) => {
          const Section = SECTIONS[kind]
          return (
            <section key={kind} id={kind} className={styles.section}>
              <Section />
            </section>
          )
        })}
        <Closing />
      </div>
      <SectionIndex kinds={kinds} current={current} />
      <Dock current={current} />
    </main>
  )
}
