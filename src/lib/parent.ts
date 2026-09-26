import type { AuthUser } from './auth'
import { canManageTraining } from './roles'
import { getDb } from './mongodb'
import { toIdFilter } from './serialize'

export async function playerIdsForParent(parentId: string) {
  const db = await getDb()
  const players = await db.collection('players').find({ parentId }).project({ _id: 1 }).toArray()
  return players.map((player) => String(player._id))
}

export async function userCanSeePlayer(user: AuthUser, playerId: string) {
  if (canManageTraining(user.role)) return true
  if (user.role !== 'PARENT') return false
  const db = await getDb()
  const player = await db.collection('players').findOne(toIdFilter(playerId))
  return Boolean(player && String(player.parentId || '') === user.id)
}

export async function playerNameById(playerId: string) {
  const db = await getDb()
  const player = await db.collection('players').findOne(toIdFilter(playerId))
  if (!player) return undefined
  return `${player.firstName} ${player.lastName}`
}
