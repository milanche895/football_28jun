import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { forbidden, notFound, requireAdmin, requireUser } from '@/lib/auth'
import { userCanSeePlayer } from '@/lib/parent'
import { serializeFee, toIdFilter } from '@/lib/serialize'
import { pushToPlayerParent } from '@/lib/push'
import { feePushMessage } from '@/lib/feePush'

export const runtime = 'nodejs'

type Params = { params: Promise<{ id: string }> }

async function withPlayerName(db: Awaited<ReturnType<typeof getDb>>, fee: Record<string, unknown> & { _id: unknown }) {
  const player = await db.collection('players').findOne(toIdFilter(String(fee.playerId)))
  const name = player ? `${player.firstName} ${player.lastName}` : undefined
  return serializeFee(fee, name)
}

export async function GET(request: Request, { params }: Params) {
  const { id } = await params
  const { user, error } = await requireUser(request)
  if (error || !user) return error

  const db = await getDb()
  const fee = await db.collection('membership_fees').findOne(toIdFilter(id))
  if (!fee) return notFound('Fee not found with id: ' + id)
  if (!(await userCanSeePlayer(user, String(fee.playerId)))) {
    return forbidden('Немате увид у ову чланарину')
  }
  return NextResponse.json(await withPlayerName(db, fee as Record<string, unknown> & { _id: unknown }))
}

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params
  const { error } = await requireAdmin(request)
  if (error) return error

  const db = await getDb()
  const existing = await db.collection('membership_fees').findOne(toIdFilter(id))
  if (!existing) return notFound('Fee not found with id: ' + id)

  const body = await request.json()
  const isPaid = body.isPaid !== undefined ? Boolean(body.isPaid) : existing.isPaid
  let paidAt = existing.paidAt
  if (body.isPaid === true && !existing.paidAt) paidAt = new Date()
  if (body.isPaid === false) paidAt = null

  if (body.playerId) {
    const player = await db.collection('players').findOne(toIdFilter(String(body.playerId)))
    if (!player) return notFound('Player not found with id: ' + body.playerId)
  }

  const update = {
    playerId: body.playerId ?? existing.playerId,
    month: body.month ?? existing.month,
    amount: body.amount !== undefined ? Number(body.amount) : existing.amount,
    isPaid,
    paidAt,
    note: body.note !== undefined ? body.note : existing.note,
    updatedAt: new Date(),
  }

  await db.collection('membership_fees').updateOne(toIdFilter(id), { $set: update })
  const fee = await db.collection('membership_fees').findOne(toIdFilter(id))
  const result = await withPlayerName(db, fee as Record<string, unknown> & { _id: unknown })
  // Родитељ се обавештава само кад чланарина постане плаћена.
  if (isPaid && !existing.isPaid) {
    await pushToPlayerParent(result.playerId, feePushMessage(result.playerName, result))
  }
  return NextResponse.json(result)
}

export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params
  const { error } = await requireAdmin(request)
  if (error) return error

  const db = await getDb()
  const result = await db.collection('membership_fees').deleteOne(toIdFilter(id))
  if (!result.deletedCount) return notFound('Fee not found with id: ' + id)
  return new NextResponse(null, { status: 204 })
}
