import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { forbidden, requireUser } from '@/lib/auth'
import { serializePlayer } from '@/lib/serialize'

export const runtime = 'nodejs'

export async function GET(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (user.role !== 'PARENT') return forbidden('Само родитељ може да види своју децу')

  const db = await getDb()
  const players = await db.collection('players').find({ parentId: user.id }).sort({ firstName: 1 }).toArray()
  return NextResponse.json(
    players.map((player) => serializePlayer(player as Record<string, unknown> & { _id: unknown }))
  )
}
