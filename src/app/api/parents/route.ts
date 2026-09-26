import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireAdmin } from '@/lib/auth'
import { serializeUser } from '@/lib/serialize'

export const runtime = 'nodejs'

export async function GET(request: Request) {
  const { error } = await requireAdmin(request)
  if (error) return error

  const db = await getDb()
  const parents = await db.collection('users').find({ role: 'PARENT' }).sort({ fullName: 1 }).toArray()
  const parentIds = parents.map((parent) => String(parent._id))
  const players = parentIds.length
    ? await db
        .collection('players')
        .find({ parentId: { $in: parentIds } })
        .project({ firstName: 1, lastName: 1, parentId: 1 })
        .toArray()
    : []

  return NextResponse.json(
    parents.map((parent) => {
      const id = String(parent._id)
      return {
        ...serializeUser(parent as Record<string, unknown> & { _id: unknown }),
        children: players
          .filter((player) => String(player.parentId || '') === id)
          .map((player) => ({
            id: String(player._id),
            firstName: String(player.firstName || ''),
            lastName: String(player.lastName || ''),
          })),
      }
    })
  )
}
