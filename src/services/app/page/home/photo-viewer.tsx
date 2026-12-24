'use client'

import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/lib/components/ui/dialog'
import type { ImageAsset } from '@/lib/image'
import styles from './photo-viewer.module.css'

/** 종이 위에 사진 한 장씩. 옆으로 밀거나 화살표로 넘긴다. */
export function PhotoViewer({
  photos,
  index,
  onClose,
}: {
  photos: ImageAsset[]
  index: number | null
  onClose(): void
}) {
  return (
    <Dialog open={index !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        glassVariant="frosted"
        aria-describedby={undefined}
        className={styles.viewer}
      >
        <DialogTitle className="sr-only">사진 크게 보기</DialogTitle>
        {index === null ? null : <Reel photos={photos} start={index} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function Reel({
  photos,
  start,
  onClose,
}: {
  photos: ImageAsset[]
  start: number
  onClose(): void
}) {
  const [at, setAt] = useState(start)
  const [reel, setReel] = useState<HTMLDivElement | null>(null)
  const go = (to: number) =>
    reel?.scrollTo({ left: reel.clientWidth * Math.min(photos.length - 1, Math.max(0, to)) })
  return (
    <>
      <div
        ref={(node) => {
          // 처음 한 번만 누른 사진 자리로 옮긴다.
          if (node && !reel) {
            node.scrollTo({ left: node.clientWidth * start, behavior: 'instant' })
            setReel(node)
          }
        }}
        className={styles.reel}
        role="group"
        aria-label="사진"
        tabIndex={0}
        onKeyDown={(event) => {
          const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
          if (!step) return
          event.preventDefault()
          go(at + step)
        }}
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget
          setAt(Math.round(scrollLeft / clientWidth))
        }}
      >
        {photos.map((photo, index) => (
          <figure key={photo.url} aria-hidden={index !== at}>
            <img
              src={photo.url}
              width={photo.width}
              height={photo.height}
              alt={`사진 ${index + 1}`}
              loading={Math.abs(index - start) < 2 ? 'eager' : 'lazy'}
              draggable={false}
            />
          </figure>
        ))}
      </div>
      <div className={styles.bar}>
        <span aria-live="polite">
          {at + 1} / {photos.length}
        </span>
        <Button
          variant="plain"
          size="none"
          aria-label="앞 사진"
          disabled={at === 0}
          onClick={() => go(at - 1)}
        >
          <ChevronLeftIcon />
        </Button>
        <Button
          variant="plain"
          size="none"
          aria-label="다음 사진"
          disabled={at === photos.length - 1}
          onClick={() => go(at + 1)}
        >
          <ChevronRightIcon />
        </Button>
        <Button variant="plain" size="none" aria-label="닫기" onClick={onClose}>
          <XIcon />
        </Button>
      </div>
    </>
  )
}
