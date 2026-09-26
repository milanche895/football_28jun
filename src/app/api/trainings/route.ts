import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { badRequest, forbidden, isCoachOrAdmin, requireUser } from '@/lib/auth'
import { isAgeGroup, parseAttendance, playerNameMap, playersExist } from '@/lib/coach'
import { playerIdsForParent } from '@/lib/parent'
import { serializeTraining } from '@/lib/serialize'

export const runtime = 'nodejs'

export async function GET(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role) && user.role !== 'PARENT') return forbidden()

  const db = await getDb()
  const names = await playerNameMap()
  const sessions = await db.collection('training_sessions').find().sort({ date: -1, createdAt: -1 }).toArray()

  let visible = sessions
  if (user.role === 'PARENT') {
    const ids = new Set(await playerIdsForParent(user.id))
    visible = sessions
      .map((session) => ({
        ...session,
        attendance: (Array.isArray(session.attendance) ? session.attendance : []).filter((item) =>
          ids.has(String((item as { playerId?: unknown }).playerId || ''))
        ),
      }))
      .filter((session) => session.attendance.length > 0)
  }

  return NextResponse.json(
    visible.map((session) =>
      serializeTraining(session as Record<string, unknown> & { _id: unknown }, names)
    )
  )
}

export async function POST(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role)) {
    return forbidden('Само тренер може да унесе тренинг')
  }

  const body = await request.json()
  const date = String(body.date || '').trim()
  const title = String(body.title || '').trim()
  const ageGroup = String(body.ageGroup || '').trim()
  const notes = String(body.notes || '').trim()
  const attendance = parseAttendance(body.attendance)

  if (!date || !title) return badRequest('Датум и назив тренинга су обавезни')
  if (!isAgeGroup(ageGroup)) return badRequest('Узраст није исправан')
  if (!attendance) return badRequest('Означите присуство бар једног играча')
  if (!(await playersExist(attendance.map((item) => item.playerId)))) {
    return badRequest('Један од изабраних играча не постоји')
  }

  const db = await getDb()
  const now = new Date()
  const doc = {
    date,
    title,
    ageGroup: ageGroup || null,
    notes: notes || null,
    attendance,
    coachId: user.id,
    coachName: user.fullName,
    createdAt: now,
    updatedAt: now,
  }
  const result = await db.collection('training_sessions').insertOne(doc)
  const names = await playerNameMap()
  return NextResponse.json(serializeTraining({ ...doc, _id: result.insertedId }, names), { status: 201 })
}
