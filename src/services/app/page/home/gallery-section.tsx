'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Picture, SectionTitle, useContent } from '@/services/app/_components'
import { siteCopy } from '@/lib/site'
import { galleryRows } from './gallery-rows'
import styles from './home.module.css'
import { PhotoViewer } from './photo-viewer'

export function GallerySection() {
  const { photos } = useContent().gallery
  const [opened, setOpened] = useState<number | null>(null)
  return (
    <>
      <div className="sr-only">
        <SectionTitle>{siteCopy.sections.gallery}</SectionTitle>
      </div>
      <div className={styles.gallery}>
        {galleryRows(photos).map((row) => (
          <div key={row.photos[0].index} className={styles.row} data-look={row.look}>
            {row.photos.map(({ photo, index }) => (
              <Button
                key={photo.url}
                variant="plain"
                size="none"
                aria-label={`사진 ${index + 1} 크게 보기`}
                // 나란한 두 장의 높이가 같도록 폭을 비율대로 나눈다.
                style={{ flex: `${(photo.width / photo.height) * 100} 1 0` }}
                onClick={() => setOpened(index)}
              >
                <Picture photo={photo} alt={`사진 ${index + 1}`} small={row.look === 'pair'} />
              </Button>
            ))}
          </div>
        ))}
      </div>
      <PhotoViewer photos={photos} index={opened} onClose={() => setOpened(null)} />
    </>
  )
}
