import type { Metadata } from 'next'
import { headers } from 'next/headers'
import NewsDetail from '@/views/NewsDetail'
import { getDb } from '@/lib/mongodb'
import { toIdFilter } from '@/lib/serialize'

// Facebook не покреће JavaScript, па наслов, опис и слику за преглед линка мора да пошаље сервер.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const db = await getDb()
  const news = await db.collection('news').findOne(toIdFilter(id))
  if (!news) return {}

  const title = String(news.title ?? '')
  const description = String(news.content ?? '').replace(/\s+/g, ' ').trim().slice(0, 200)
  const image = news.coverImageUrl ? String(news.coverImageUrl) : '/logo.png'
  const requestHeaders = await headers()
  const host = requestHeaders.get('host')
  const protocol = requestHeaders.get('x-forwarded-proto') || 'https'

  return {
    metadataBase: host ? new URL(`${protocol}://${host}`) : undefined,
    title,
    description,
    openGraph: {
      type: 'article',
      title,
      description,
      images: [image],
      url: `/news/${id}`,
    },
  }
}

export default function NewsDetailPage() {
  return <NewsDetail />
}
