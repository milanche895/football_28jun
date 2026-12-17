import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireNonParent, notFound } from '@/lib/auth'
import { serializeNews, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

type Params = { params: { id: string } }

export async function GET(_request: Request, { params }: Params) {
  const db = await getDb()
  const news = await db.collection('news').findOne(toIdFilter(params.id))
  if (!news) return notFound('News not found with id: ' + params.id)
  return NextResponse.json(serializeNews(news as Record<string, unknown> & { _id: unknown }))
}

export async function PUT(request: Request, { params }: Params) {
  const { error } = await requireNonParent(request)
  if (error) return error

  const db = await getDb()
  const existing = await db.collection('news').findOne(toIdFilter(params.id))
  if (!existing) return notFound('News not found with id: ' + params.id)

  const body = await request.json()
  const update = {
    title: body.title,
    content: body.content,
    coverImageUrl: body.coverImageUrl ?? existing.coverImageUrl,
    category: body.category ?? existing.category,
    updatedAt: new Date(),
  }

  await db.collection('news').updateOne(toIdFilter(params.id), { $set: update })
  const news = await db.collection('news').findOne(toIdFilter(params.id))
  return NextResponse.json(serializeNews(news as Record<string, unknown> & { _id: unknown }))
}

export async function DELETE(request: Request, { params }: Params) {
  const { error } = await requireNonParent(request)
  if (error) return error

  const db = await getDb()
  const result = await db.collection('news').deleteOne(toIdFilter(params.id))
  if (!result.deletedCount) return notFound('News not found with id: ' + params.id)
  return new NextResponse(null, { status: 204 })
}
