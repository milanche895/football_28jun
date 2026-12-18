import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireAdmin, requireUser, badRequest, forbidden } from '@/lib/auth'
import { canManageTraining, isStaffRole } from '@/lib/roles'
import { serializePlayer } from '@/lib/serialize'

export const runtime = 'nodejs'

type PlayerDoc = Record<string, unknown> & { _id: unknown }

export async function GET(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error

  const db = await getDb()

  // Admin and coaching staff: full records.
  if (canManageTraining(user.role)) {
    const players = await db.collection('players').find().toArray()
    return NextResponse.json(players.map((player) => serializePlayer(player as PlayerDoc)))
  }

  // Parents: only their own children.
  if (user.role === 'PARENT') {
    const players = await db.collection('players').find({ parentId: user.id }).toArray()
    return NextResponse.json(players.map((player) => serializePlayer(player as PlayerDoc)))
  }

  // Other club staff: roster only, without contact details or notes.
  if (isStaffRole(user.role)) {
    const players = await db.collection('players').find().toArray()
    return NextResponse.json(
      players.map((player) => {
        const { id, firstName, lastName, position, ageGroup, jerseyNumber, isActive } =
          serializePlayer(player as PlayerDoc)
        return { id, firstName, lastName, position, ageGroup, jerseyNumber, isActive }
      })
    )
  }

  return forbidden()
}

export async function POST(request: Request) {
  const { error } = await requireAdmin(request)
  if (error) return error

  const body = await request.json()
  if (!body.firstName || !body.lastName || !body.dateOfBirth) {
    return badRequest('firstName, lastName and dateOfBirth are required')
  }

  const now = new Date()
  const doc = {
    firstName: String(body.firstName),
    lastName: String(body.lastName),
    dateOfBirth: String(body.dateOfBirth),
    position: body.position || null,
    parentName: body.parentName || null,
    phone: body.phone || null,
    email: body.email || null,
    joinDate: body.joinDate || now.toISOString().slice(0, 10),
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    notes: body.notes || null,
    parentId: body.parentId ? String(body.parentId) : null,
    createdAt: now,
    updatedAt: now,
  }

  const db = await getDb()
  const result = await db.collection('players').insertOne(doc)
  return NextResponse.json(serializePlayer({ ...doc, _id: result.insertedId }), { status: 201 })
}
