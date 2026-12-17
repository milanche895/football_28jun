import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { badRequest, forbidden, isCoachOrAdmin, notFound, requireUser } from '@/lib/auth'
import { playerIdsForParent, playerNameById } from '@/lib/parent'
import { pushToAllParents, pushToParent, pushToPlayerParent } from '@/lib/push'
import { serializeNotice, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

async function parentNameById(parentUserId: string) {
  const db = await getDb()
  const parent = await db.collection('users').findOne(toIdFilter(parentUserId))
  if (!parent || parent.role !== 'PARENT') return undefined
  return String(parent.fullName || '')
}

async function withNames(entries: Array<Record<string, unknown> & { _id: unknown; playerId?: unknown; parentUserId?: unknown }>) {
  return Promise.all(
    entries.map(async (entry) => {
      const playerId = entry.playerId ? String(entry.playerId) : ''
      const parentUserId = entry.parentUserId ? String(entry.parentUserId) : ''
      return serializeNotice(
        entry,
        playerId ? await playerNameById(playerId) : undefined,
        parentUserId ? await parentNameById(parentUserId) : undefined
      )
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
          $or: [
            { playerId: null, parentUserId: null },
            { playerId: { $in: await playerIdsForParent(user.id) }, parentUserId: null },
            { parentUserId: user.id },
          ],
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
  const parentUserId = String(body.parentUserId || '').trim()

  if (!title || !message) return badRequest('Наслов и текст обавештења су обавезни')

  const db = await getDb()
  let playerName: string | undefined
  let parentName: string | undefined
  if (parentUserId) {
    const parent = await db.collection('users').findOne(toIdFilter(parentUserId))
    if (!parent || parent.role !== 'PARENT') return notFound('Родитељ није пронађен')
    parentName = String(parent.fullName || '')
  } else if (playerId) {
    const player = await db.collection('players').findOne(toIdFilter(playerId))
    if (!player) return notFound('Играч није пронађен')
    playerName = `${player.firstName} ${player.lastName}`
  }

  const now = new Date()
  const doc = {
    title,
    message,
    playerId: parentUserId ? null : playerId || null,
    parentUserId: parentUserId || null,
    authorId: user.id,
    authorName: user.fullName,
    createdAt: now,
  }
  const result = await db.collection('coach_notices').insertOne(doc)
  const push = { title, body: message, url: '/roditelj?tab=obavestenja' }
  if (parentUserId) await pushToParent(parentUserId, push)
  else if (playerId) await pushToPlayerParent(playerId, push)
  else await pushToAllParents(push)
  return NextResponse.json(
    serializeNotice({ ...doc, _id: result.insertedId }, playerName, parentName),
    { status: 201 }
  )
}
