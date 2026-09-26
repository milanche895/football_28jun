import {
  AGE_GROUPS,
  ATTENDANCE_STATUSES,
  DEVELOPMENT_SKILLS,
  PLAYER_POSITIONS,
  PREFERRED_FEET,
  SQUAD_ROLES,
} from '@/types'
import { getDb } from './mongodb'
import { toIdFilter } from './serialize'

const attendanceSet = new Set<string>(ATTENDANCE_STATUSES.map((item) => item.value))
const squadSet = new Set<string>(SQUAD_ROLES.map((item) => item.value))
const ageSet = new Set<string>(AGE_GROUPS.map((item) => item.value))
const footSet = new Set<string>(PREFERRED_FEET.map((item) => item.value))
const positionSet = new Set<string>(PLAYER_POSITIONS)

export function isAgeGroup(value: string) {
  return !value || ageSet.has(value)
}

export function isFoot(value: string) {
  return !value || footSet.has(value)
}

export function isPosition(value: string) {
  return !value || positionSet.has(value)
}

export function parseSkills(value: unknown): Record<string, number> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const source = value as Record<string, unknown>
  const skills: Record<string, number> = {}
  for (const skill of DEVELOPMENT_SKILLS) {
    const rating = Number(source[skill.value])
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return null
    skills[skill.value] = rating
  }
  return skills
}

export function parseAttendance(value: unknown) {
  if (!Array.isArray(value) || value.length === 0) return null
  const rows: { playerId: string; status: string; note: string | null }[] = []
  const seen = new Set<string>()
  for (const item of value) {
    if (!item || typeof item !== 'object') return null
    const row = item as Record<string, unknown>
    const playerId = String(row.playerId || '').trim()
    const status = String(row.status || '').trim()
    const note = String(row.note || '').trim()
    if (!playerId || !attendanceSet.has(status) || seen.has(playerId)) return null
    seen.add(playerId)
    rows.push({ playerId, status, note: note || null })
  }
  return rows
}

export function parseSquad(value: unknown) {
  if (!Array.isArray(value)) return null
  const rows: { playerId: string; role: string }[] = []
  const seen = new Set<string>()
  for (const item of value) {
    if (!item || typeof item !== 'object') return null
    const row = item as Record<string, unknown>
    const playerId = String(row.playerId || '').trim()
    const role = String(row.role || '').trim()
    if (!playerId || !squadSet.has(role) || seen.has(playerId)) return null
    seen.add(playerId)
    rows.push({ playerId, role })
  }
  return rows
}

export async function playersExist(ids: string[]) {
  const db = await getDb()
  for (const id of ids) {
    const player = await db.collection('players').findOne(toIdFilter(id))
    if (!player) return false
  }
  return true
}

export async function playerNameMap() {
  const db = await getDb()
  const players = await db.collection('players').find().project({ firstName: 1, lastName: 1 }).toArray()
  const names: Record<string, string> = {}
  for (const player of players) {
    names[String(player._id)] = `${player.firstName} ${player.lastName}`
  }
  return names
}
