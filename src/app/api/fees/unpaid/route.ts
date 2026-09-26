import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireUser } from '@/lib/auth'
import { serializeFee, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

export async function GET(request: Request) {
  const { error } = await requireUser(request)
  if (error) return error

  const db = await getDb()
  const fees = await db.collection('membership_fees').find({ isPaid: false }).toArray()
  const serialized = await Promise.all(
    fees.map(async (fee) => {
      const player = await db.collection('players').findOne(toIdFilter(String(fee.playerId)))
      const name = player ? `${player.firstName} ${player.lastName}` : undefined
      return serializeFee(fee as Record<string, unknown> & { _id: unknown }, name)
    })
  )
  return NextResponse.json(serialized)
}
