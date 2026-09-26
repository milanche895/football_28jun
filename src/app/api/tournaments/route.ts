import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { badRequest, forbidden, isCoachOrAdmin, requireUser } from '@/lib/auth'
import { isAgeGroup, parseSquad, playerNameMap, playersExist } from '@/lib/coach'
import { playerIdsForParent } from '@/lib/parent'
import { serializeTournament } from '@/lib/serialize'
import { notifyParentsAboutTournament } from '@/lib/tournamentNotice'

export const runtime = 'nodejs'

export async function GET(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role) && user.role !== 'PARENT') return forbidden()

  const db = await getDb()
  const names = await playerNameMap()
  const tournaments = await db.collection('tournaments').find().sort({ date: -1, createdAt: -1 }).toArray()

  let visible = tournaments
  if (user.role === 'PARENT') {
    const ids = new Set(await playerIdsForParent(user.id))
    visible = tournaments.filter((tournament) =>
      (Array.isArray(tournament.squad) ? tournament.squad : []).some((item) =>
        ids.has(String((item as { playerId?: unknown }).playerId || ''))
      )
    )
  }

  return NextResponse.json(
    visible.map((tournament) =>
      serializeTournament(tournament as Record<string, unknown> & { _id: unknown }, names)
    )
  )
}

export async function POST(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role)) {
    return forbidden('Само тренер може да одреди састав')
  }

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

  const db = await getDb()
  const now = new Date()
  const doc = {
    name,
    date,
    location: location || null,
    ageGroup: ageGroup || null,
    note: note || null,
    result: resultText || null,
    squad,
    coachId: user.id,
    coachName: user.fullName,
    createdAt: now,
    updatedAt: now,
  }
  const inserted = await db.collection('tournaments').insertOne(doc)
  try {
    await notifyParentsAboutTournament({
      squad,
      name,
      date,
      location: location || null,
      note: note || null,
      authorId: user.id,
      authorName: user.fullName,
    })
  } catch (error) {
    await db.collection('tournaments').deleteOne({ _id: inserted.insertedId })
    throw error
  }
  const names = await playerNameMap()
  return NextResponse.json(serializeTournament({ ...doc, _id: inserted.insertedId }, names), { status: 201 })
}
