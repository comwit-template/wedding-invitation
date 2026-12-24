import type { ImageAsset } from '@/lib/image'
import { cn } from '@/lib/utils'

/** 자르지 않은 사진. 자리는 원본 비율대로 미리 잡는다. */
export function Picture({
  photo,
  alt,
  eager,
  small,
  className,
}: {
  photo: ImageAsset
  alt: string
  eager?: boolean
  /** 화면 폭의 절반보다 작게 나올 때. */
  small?: boolean
  className?: string
}) {
  return (
    <img
      src={photo.url}
      srcSet={
        photo.thumb
          ? `${photo.thumb} ${Math.round((720 * photo.width) / Math.max(photo.width, photo.height))}w, ${photo.url} ${photo.width}w`
          : undefined
      }
      sizes={small ? '(min-width: 1024px) 210px, 50vw' : '(min-width: 1024px) 420px, 100vw'}
      width={photo.width}
      height={photo.height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className={cn('block h-auto w-full bg-letter-line/50', className)}
    />
  )
}
