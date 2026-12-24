'use client'

import type { SectionKind } from '@/lib/site'
import { useContent } from '@/services/app/_components'
import styles from './home.module.css'

/** PC 왼쪽에 멈춰 있는 사진. 장소, 마음, 답장을 읽는 동안에만 그 구간의 사진으로 바뀐다. */
export function Stage({ current }: { current: SectionKind | null }) {
  const { cover, place, gift, reply } = useContent()
  const scenes = [
    { kind: null, photo: cover.photo },
    { kind: 'place', photo: place.photo },
    { kind: 'gift', photo: gift.photo },
    { kind: 'reply', photo: reply.photo },
  ].flatMap(({ kind, photo }) => (photo ? [{ kind, photo }] : []))
  const shown = scenes.find((scene) => scene.kind === current) ?? scenes[0]
  return (
    <div className={styles.stage} aria-hidden="true">
      <div className={styles.print}>
        {scenes.map((scene) => (
          <img
            key={scene.kind}
            src={scene.photo.url}
            width={scene.photo.width}
            height={scene.photo.height}
            alt=""
            loading={scene.kind ? 'lazy' : 'eager'}
            decoding="async"
            data-shown={scene === shown}
          />
        ))}
      </div>
    </div>
  )
}
