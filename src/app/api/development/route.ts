import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { badRequest, forbidden, isCoachOrAdmin, notFound, requireUser } from '@/lib/auth'
import { parseSkills } from '@/lib/coach'
import { playerIdsForParent, playerNameById } from '@/lib/parent'
import { serializeDevelopment, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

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
    .collection('development_reports')
    .find(filter)
    .sort({ date: -1, createdAt: -1 })
    .toArray()

  const reports = await Promise.all(
    entries.map(async (entry) =>
      serializeDevelopment(
        entry as Record<string, unknown> & { _id: unknown },
        await playerNameById(String(entry.playerId || ''))
      )
    )
  )
  return NextResponse.json(reports)
}

export async function POST(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role)) {
    return forbidden('Само тренер може да унесе процену')
  }

  const body = await request.json()
  const playerId = String(body.playerId || '').trim()
  const date = String(body.date || '').trim()
  const comment = String(body.comment || '').trim()
  const goal = String(body.goal || '').trim()
  const skills = parseSkills(body.skills)

  if (!playerId || !date) return badRequest('Играч и датум су обавезни')
  if (!skills) return badRequest('Свака вештина мора имати оцену од 1 до 5')

  const db = await getDb()
  const player = await db.collection('players').findOne(toIdFilter(playerId))
  if (!player) return notFound('Играч није пронађен')

  const now = new Date()
  const doc = {
    playerId,
    date,
    skills,
    comment: comment || null,
    goal: goal || null,
    coachId: user.id,
    coachName: user.fullName,
    createdAt: now,
    updatedAt: now,
  }
  const result = await db.collection('development_reports').insertOne(doc)
  return NextResponse.json(
    serializeDevelopment({ ...doc, _id: result.insertedId }, `${player.firstName} ${player.lastName}`),
    { status: 201 }
  )
}
