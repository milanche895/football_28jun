import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { badRequest, forbidden, isCoachOrAdmin, notFound, requireUser } from '@/lib/auth'
import { playerIdsForParent, playerNameById } from '@/lib/parent'
import { serializeNotice, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

async function withNames(entries: Array<Record<string, unknown> & { _id: unknown; playerId?: unknown }>) {
  return Promise.all(
    entries.map(async (entry) => {
      const playerId = entry.playerId ? String(entry.playerId) : ''
      return serializeNotice(entry, playerId ? await playerNameById(playerId) : undefined)
    })
  )
}

export async function GET(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role) && user.role !== 'PARENT') return forbidden()

  const db = await getDb()
  const filter: Record<string, unknown> =
    user.role === 'PARENT'
      ? {
          $or: [{ playerId: null }, { playerId: { $in: await playerIdsForParent(user.id) } }],
        }
      : {}

  const notices = await db.collection('coach_notices').find(filter).sort({ createdAt: -1 }).toArray()
  return NextResponse.json(await withNames(notices as Array<Record<string, unknown> & { _id: unknown }>))
}

export async function POST(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role)) {
    return forbidden('Само тренер може да пошаље обавештење')
  }

  const body = await request.json()
  const title = String(body.title || '').trim()
  const message = String(body.message || '').trim()
  const playerId = String(body.playerId || '').trim()

  if (!title || !message) return badRequest('Наслов и текст обавештења су обавезни')

  const db = await getDb()
  let playerName: string | undefined
  if (playerId) {
    const player = await db.collection('players').findOne(toIdFilter(playerId))
    if (!player) return notFound('Играч није пронађен')
    playerName = `${player.firstName} ${player.lastName}`
  }

  const now = new Date()
  const doc = {
    title,
    message,
    playerId: playerId || null,
    authorId: user.id,
    authorName: user.fullName,
    createdAt: now,
  }
  const result = await db.collection('coach_notices').insertOne(doc)
  return NextResponse.json(
    serializeNotice({ ...doc, _id: result.insertedId }, playerName),
    { status: 201 }
  )
}
