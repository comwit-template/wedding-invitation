import type { Metadata } from 'next'
import { connection } from 'next/server'
import { buildMetadata } from '@/lib/seo'
import HomePage from '@/services/app/page/home'
import { siteApi } from '@/services/app/state/source'

/** 메신저에 보낼 때 나오는 제목과 사진도 관리자에서 고친 것을 따른다. */
export async function generateMetadata(): Promise<Metadata> {
  await connection()
  const content = await siteApi.find()
  if (!content) return buildMetadata({ path: '/' })
  const { title, description, image } = content.share
  return {
    ...buildMetadata({ title, description, path: '/', ogImage: image }),
    title: { absolute: title },
  }
}

export default function Page() {
  return <HomePage />
}
