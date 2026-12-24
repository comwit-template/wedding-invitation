'use client'

import { useEffect, useState } from 'react'
import type { SectionKind } from '@/lib/site'

/** 화면 위에서 4분의 1쯤에 걸린 구간. 첫 장과 맨 끝에서는 null 이다. */
export function useSectionInView(kinds: SectionKind[]) {
  const [current, setCurrent] = useState<SectionKind | null>(null)
  const names = kinds.join()
  useEffect(() => {
    const seen = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          if (isIntersecting) seen.add(target.id)
          else seen.delete(target.id)
        const found = names.split(',').findLast((name) => seen.has(name))
        setCurrent((found as SectionKind | undefined) ?? null)
      },
      { rootMargin: '-26% 0px -73% 0px' },
    )
    for (const name of names.split(',')) {
      const section = document.getElementById(name)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [names])
  return current
}
