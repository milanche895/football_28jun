import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { badRequest, forbidden, isCoachOrAdmin, notFound, requireUser } from '@/lib/auth'
import { isAgeGroup, parseAttendance, playerNameMap, playersExist } from '@/lib/coach'
import { serializeTraining, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

type Params = { params: Promise<{ id: string }> }

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role)) return forbidden()

  const db = await getDb()
  const existing = await db.collection('training_sessions').findOne(toIdFilter(id))
  if (!existing) return notFound('Тренинг није пронађен')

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

  const update = {
    date,
    title,
    ageGroup: ageGroup || null,
    notes: notes || null,
    attendance,
    updatedAt: new Date(),
  }
  await db.collection('training_sessions').updateOne(toIdFilter(id), { $set: update })
  const names = await playerNameMap()
  return NextResponse.json(
    serializeTraining({ ...existing, ...update, _id: existing._id }, names)
  )
}

export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role)) return forbidden()

  const db = await getDb()
  const result = await db.collection('training_sessions').deleteOne(toIdFilter(id))
  if (!result.deletedCount) return notFound('Тренинг није пронађен')
  return new NextResponse(null, { status: 204 })
}
