import type { ImageAsset } from '@/lib/image'

export type GalleryRow = { photos: { photo: ImageAsset; index: number }[]; look: 'full' | 'pair' | 'left' | 'right' }

/**
 * 사진을 자르지 않고 줄을 짠다. 가로 사진은 한 줄을 다 쓰고, 세로 사진은 이어지면 둘씩 나란히,
 * 혼자면 한쪽에 여백을 두고 놓는다. 몇 장을 어떤 순서로 넣어도 된다.
 */
export function galleryRows(photos: ImageAsset[]): GalleryRow[] {
  const rows: GalleryRow[] = []
  let alone = 0
  for (let index = 0; index < photos.length; index++) {
    const item = { photo: photos[index], index }
    const next = photos[index + 1]
    if (item.photo.width >= item.photo.height) rows.push({ photos: [item], look: 'full' })
    else if (next && next.width < next.height) {
      rows.push({ photos: [item, { photo: next, index: index + 1 }], look: 'pair' })
      index++
    } else rows.push({ photos: [item], look: alone++ % 2 ? 'left' : 'right' })
  }
  return rows
}
