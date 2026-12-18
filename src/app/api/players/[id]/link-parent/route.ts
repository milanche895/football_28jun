import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { badRequest, notFound, requireAdmin } from '@/lib/auth'
import { serializePlayer, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

type Params = { params: Promise<{ id: string }> }

export async function POST(request: Request, { params }: Params) {
  const { id } = await params
  const { error } = await requireAdmin(request)
  if (error) return error

  const body = await request.json()
  const parentEmail = String(body.parentEmail || '').trim()
  if (!parentEmail) return badRequest('Имејл родитеља је обавезан')

  const db = await getDb()
  const player = await db.collection('players').findOne(toIdFilter(id))
  if (!player) return notFound('Играч није пронађен')

  const parent = await db.collection('users').findOne({ email: parentEmail, role: 'PARENT' })
  if (!parent) return badRequest('Родитељски налог са тим имејлом није пронађен')

  await db.collection('players').updateOne(toIdFilter(id), {
    $set: {
      parentId: String(parent._id),
      parentName: parent.fullName,
      email: parent.email,
      phone: player.phone || parent.phone || null,
      updatedAt: new Date(),
    },
  })

  const updated = await db.collection('players').findOne(toIdFilter(id))
  return NextResponse.json(serializePlayer(updated as Record<string, unknown> & { _id: unknown }))
}
