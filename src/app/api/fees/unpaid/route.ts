import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { forbidden, requireUser } from '@/lib/auth'
import { playerIdsForParent } from '@/lib/parent'
import { serializeFee, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

export async function GET(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (user.role !== 'ADMIN' && user.role !== 'PARENT') {
    return forbidden('Немате увид у чланарине')
  }

  const db = await getDb()
  const filter: Record<string, unknown> = { isPaid: false }
  if (user.role === 'PARENT') {
    filter.playerId = { $in: await playerIdsForParent(user.id) }
  }
  const fees = await db.collection('membership_fees').find(filter).toArray()
  const serialized = await Promise.all(
    fees.map(async (fee) => {
      const player = await db.collection('players').findOne(toIdFilter(String(fee.playerId)))
      const name = player ? `${player.firstName} ${player.lastName}` : undefined
      return serializeFee(fee as Record<string, unknown> & { _id: unknown }, name)
    })
  )
  return NextResponse.json(serialized)
}
