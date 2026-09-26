import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireUser, badRequest, notFound } from '@/lib/auth'
import { serializeFee, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

async function playerName(db: Awaited<ReturnType<typeof getDb>>, playerId: string) {
  const player = await db.collection('players').findOne(toIdFilter(playerId))
  if (!player) return undefined
  return `${player.firstName} ${player.lastName}`
}

export async function GET(request: NextRequest) {
  const { error } = await requireUser(request)
  if (error) return error

  const playerId = request.nextUrl.searchParams.get('playerId')
  const month = request.nextUrl.searchParams.get('month')
  const db = await getDb()

  const filter: Record<string, string> = {}
  if (playerId) filter.playerId = playerId
  if (month) filter.month = month

  const fees = await db.collection('membership_fees').find(filter).toArray()
  const serialized = await Promise.all(
    fees.map(async (fee) =>
      serializeFee(
        fee as Record<string, unknown> & { _id: unknown },
        await playerName(db, String(fee.playerId))
      )
    )
  )
  return NextResponse.json(serialized)
}

export async function POST(request: Request) {
  const { error } = await requireUser(request)
  if (error) return error

  const body = await request.json()
  if (!body.playerId || !body.month || body.amount == null) {
    return badRequest('playerId, month and amount are required')
  }

  const db = await getDb()
  const player = await db.collection('players').findOne(toIdFilter(String(body.playerId)))
  if (!player) return notFound('Player not found with id: ' + body.playerId)

  const existing = await db.collection('membership_fees').findOne({
    playerId: String(body.playerId),
    month: String(body.month),
  })
  if (existing) {
    return badRequest('Fee already exists for this player and month')
  }

  const now = new Date()
  const isPaid = Boolean(body.isPaid)
  const doc = {
    playerId: String(body.playerId),
    month: String(body.month),
    amount: Number(body.amount),
    isPaid,
    paidAt: isPaid ? now : null,
    note: body.note || null,
    createdAt: now,
    updatedAt: now,
  }

  const result = await db.collection('membership_fees').insertOne(doc)
  return NextResponse.json(
    serializeFee({ ...doc, _id: result.insertedId }, `${player.firstName} ${player.lastName}`),
    { status: 201 }
  )
}
