import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { badRequest, forbidden, isCoachOrAdmin, notFound, requireUser } from '@/lib/auth'
import { playerIdsForParent, playerNameById } from '@/lib/parent'
import { serializeProgress, toIdFilter } from '@/lib/serialize'
import { PROGRESS_AREAS } from '@/types'

export const runtime = 'nodejs'

const areas = new Set<string>(PROGRESS_AREAS.map((item) => item.value))

async function withNames(
  entries: Array<Record<string, unknown> & { _id: unknown; playerId?: unknown }>
) {
  return Promise.all(
    entries.map(async (entry) =>
      serializeProgress(entry, await playerNameById(String(entry.playerId || '')))
    )
  )
}

export async function GET(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role) && user.role !== 'PARENT') return forbidden()

  const db = await getDb()
  const filter: Record<string, unknown> = {}
  if (user.role === 'PARENT') {
    filter.playerId = { $in: await playerIdsForParent(user.id) }
  }

  const entries = await db
    .collection('progress_entries')
    .find(filter)
    .sort({ date: -1, createdAt: -1 })
    .toArray()

  return NextResponse.json(await withNames(entries as Array<Record<string, unknown> & { _id: unknown }>))
}

export async function POST(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role)) {
    return forbidden('Само тренер може да унесе напредак')
  }

  const body = await request.json()
  const playerId = String(body.playerId || '').trim()
  const date = String(body.date || '').trim()
  const area = String(body.area || '').trim()
  const rating = Number(body.rating)
  const comment = String(body.comment || '').trim()

  if (!playerId || !date || !area) {
    return badRequest('Играч, датум и област су обавезни')
  }
  if (!areas.has(area)) return badRequest('Област напретка није исправна')
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return badRequest('Оцена мора бити од 1 до 5')
  }

  const db = await getDb()
  const player = await db.collection('players').findOne(toIdFilter(playerId))
  if (!player) return notFound('Играч није пронађен')

  const now = new Date()
  const doc = {
    playerId,
    date,
    area,
    rating,
    comment: comment || null,
    coachName: user.fullName,
    createdAt: now,
    updatedAt: now,
  }
  const result = await db.collection('progress_entries').insertOne(doc)
  return NextResponse.json(
    serializeProgress(
      { ...doc, _id: result.insertedId },
      `${player.firstName} ${player.lastName}`
    ),
    { status: 201 }
  )
}
