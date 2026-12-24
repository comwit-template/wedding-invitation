'use client'

import { Button } from '@/lib/components/ui/button'
import { copyText } from '@/lib/copy-text'
import { sampleSite } from '@/lib/site-mode'
import { Picture, useContent } from '@/services/app/_components'
import styles from './home.module.css'

export function Closing() {
  const { closing, cover, share } = useContent()

  /** 휴대폰에서는 보낼 앱을 고르고, 안 되면 주소를 복사한다. */
  async function send() {
    const url = location.origin + location.pathname
    if (navigator.share) {
      const sent = await navigator.share({ title: share.title, url }).then(
        () => true,
        (error: unknown) => error instanceof DOMException && error.name === 'AbortError',
      )
      if (sent) return
    }
    await copyText(url, '초대장 주소를 복사했어요.')
  }

  return (
    <footer className={styles.closing}>
      {closing.photo ? <Picture photo={closing.photo} alt="" className={styles.bleed} /> : null}
      <p className={styles.body}>{closing.body}</p>
      <Button variant="plain" size="none" className={styles.outline} onClick={send}>
        초대장 보내기
      </Button>
      {cover.mark ? <p className={styles.mark}>{cover.mark}</p> : null}
      {sampleSite ? (
        <p className={styles.sample}>
          사람과 장소, 날짜는 견본이고 사진은 AI로 만들었어요.
        </p>
      ) : null}
    </footer>
  )
}
