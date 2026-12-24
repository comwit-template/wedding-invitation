import type { MetadataRoute } from 'next'

/**
 * 초대장은 검색에 나오지 않는다. 화면마다 noindex 를 붙였고(`next.config.ts`, `src/lib/seo`),
 * 검색 로봇이 그 표시를 읽어야 하므로 여기서는 막지 않는다.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' } }
}
