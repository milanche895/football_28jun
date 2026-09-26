import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireAdmin, badRequest } from '@/lib/auth'
import { serializePlayer } from '@/lib/serialize'

export const runtime = 'nodejs'

export async function GET() {
  const db = await getDb()
  const players = await db.collection('players').find().toArray()
  return NextResponse.json(
    players.map((player) => serializePlayer(player as Record<string, unknown> & { _id: unknown }))
  )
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
