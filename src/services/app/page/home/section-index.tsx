'use client'

import Link from 'next/link'
import { siteCopy, type SectionKind } from '@/lib/site'
import styles from './home.module.css'

/** PC 오른쪽 끝에 놓인 차례. */
export function SectionIndex({
  kinds,
  current,
}: {
  kinds: SectionKind[]
  current: SectionKind | null
}) {
  return (
    <nav className={styles.index} aria-label="차례">
      {kinds.map((kind) => (
        <Link key={kind} href={`#${kind}`} aria-current={kind === current ? 'true' : undefined}>
          {siteCopy.sections[kind]}
        </Link>
      ))}
    </nav>
  )
}
