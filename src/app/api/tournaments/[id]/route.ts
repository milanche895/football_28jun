import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { badRequest, forbidden, isCoachOrAdmin, notFound, requireUser } from '@/lib/auth'
import { isAgeGroup, parseSquad, playerNameMap, playersExist } from '@/lib/coach'
import { serializeTournament, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

type Params = { params: Promise<{ id: string }> }

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role)) return forbidden()

  const db = await getDb()
  const existing = await db.collection('tournaments').findOne(toIdFilter(id))
  if (!existing) return notFound('Турнир није пронађен')

  const body = await request.json()
  const name = String(body.name || '').trim()
  const date = String(body.date || '').trim()
  const location = String(body.location || '').trim()
  const ageGroup = String(body.ageGroup || '').trim()
  const note = String(body.note || '').trim()
  const resultText = String(body.result || '').trim()
  const squad = parseSquad(body.squad)

  if (!name || !date) return badRequest('Назив и датум турнира су обавезни')
  if (!isAgeGroup(ageGroup)) return badRequest('Узраст није исправан')
  if (!squad) return badRequest('Састав није исправан')
  if (!(await playersExist(squad.map((item) => item.playerId)))) {
    return badRequest('Један од изабраних играча не постоји')
  }

  const update = {
    name,
    date,
    location: location || null,
    ageGroup: ageGroup || null,
    note: note || null,
    result: resultText || null,
    squad,
    updatedAt: new Date(),
  }
  await db.collection('tournaments').updateOne(toIdFilter(id), { $set: update })
  const names = await playerNameMap()
  return NextResponse.json(serializeTournament({ ...existing, ...update, _id: existing._id }, names))
}

export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role)) return forbidden()

  const db = await getDb()
  const result = await db.collection('tournaments').deleteOne(toIdFilter(id))
  if (!result.deletedCount) return notFound('Турнир није пронађен')
  return new NextResponse(null, { status: 204 })
}
