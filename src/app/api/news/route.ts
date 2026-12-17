import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireNonParent, getAuthUser, badRequest } from '@/lib/auth'
import { serializeNews } from '@/lib/serialize'

export const runtime = 'nodejs'

export async function GET() {
  const db = await getDb()
  const news = await db.collection('news').find().sort({ createdAt: -1 }).toArray()
  return NextResponse.json(news.map((item) => serializeNews(item as Record<string, unknown> & { _id: unknown })))
}

export async function POST(request: Request) {
  const { error } = await requireNonParent(request)
  if (error) return error
  const author = await getAuthUser(request)

  const body = await request.json()
  if (!body.title || !body.content) {
    return badRequest('title and content are required')
  }

  const now = new Date()
  const doc = {
    title: String(body.title),
    content: String(body.content),
    coverImageUrl: body.coverImageUrl || null,
    category: body.category || 'OSTALO',
    authorId: author?.id || null,
    createdAt: now,
    updatedAt: now,
  }

  const db = await getDb()
  const result = await db.collection('news').insertOne(doc)
  return NextResponse.json(serializeNews({ ...doc, _id: result.insertedId }), { status: 201 })
}
