'use client'

import Link from 'next/link'
import { CopyIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { copyText } from '@/lib/copy-text'
import { Picture, SectionTitle, useContent } from '@/services/app/_components'
import styles from './home.module.css'

/** 열쇠 값 없이 여는 지도. 주소로 찾아 각 지도의 길찾기로 이어진다. */
const maps = (address: string) => {
  const query = encodeURIComponent(address)
  return [
    ['카카오맵', `https://map.kakao.com/link/search/${query}`],
    ['네이버 지도', `https://map.naver.com/p/search/${query}`],
    ['구글 지도', `https://www.google.com/maps/search/?api=1&query=${query}`],
  ]
}

export function PlaceSection() {
  const { place } = useContent()
  return (
    <>
      {place.photo ? (
        <Picture photo={place.photo} alt={`${place.name} 안`} className={styles.scene} />
      ) : null}
      <SectionTitle>{place.name}</SectionTitle>
      {place.hall ? <p className={styles.hall}>{place.hall}</p> : null}
      <div className={styles.address}>
        <address>
          {place.address}
          {place.phone ? <a href={`tel:${place.phone}`}>{place.phone}</a> : null}
        </address>
        <Button
          variant="plain"
          size="none"
          aria-label="주소 복사하기"
          onClick={() => copyText(place.address, '주소를 복사했어요.')}
        >
          <CopyIcon />
        </Button>
      </div>
      <div className={styles.maps}>
        {maps(place.address).map(([label, href]) => (
          <Link key={label} href={href} prefetch={false} target="_blank" rel="noopener noreferrer">
            {label}
          </Link>
        ))}
      </div>
      {place.road ? (
        <Picture photo={place.road} alt="들어오는 길" className={styles.bleed} />
      ) : null}
      {place.guides.length ? (
        <dl className={styles.guides}>
          {place.guides.map((guide) => (
            <div key={guide.label}>
              <dt>{guide.label}</dt>
              <dd>{guide.body}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </>
  )
}
