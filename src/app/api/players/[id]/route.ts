import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireAdmin, notFound } from '@/lib/auth'
import { serializePlayer, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

type Params = { params: { id: string } }

export async function GET(_request: Request, { params }: Params) {
  const db = await getDb()
  const player = await db.collection('players').findOne(toIdFilter(params.id))
  if (!player) return notFound('Player not found with id: ' + params.id)
  return NextResponse.json(serializePlayer(player as Record<string, unknown> & { _id: unknown }))
}

export async function PUT(request: Request, { params }: Params) {
  const { error } = await requireAdmin(request)
  if (error) return error

  const db = await getDb()
  const existing = await db.collection('players').findOne(toIdFilter(params.id))
  if (!existing) return notFound('Player not found with id: ' + params.id)

  const body = await request.json()
  const update = {
    firstName: body.firstName,
    lastName: body.lastName,
    dateOfBirth: body.dateOfBirth,
    position: body.position ?? existing.position,
    parentName: body.parentName ?? existing.parentName,
    phone: body.phone ?? existing.phone,
    email: body.email ?? existing.email,
    joinDate: body.joinDate ?? existing.joinDate,
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive,
    notes: body.notes ?? existing.notes,
    updatedAt: new Date(),
  }

  await db.collection('players').updateOne(toIdFilter(params.id), { $set: update })
  const player = await db.collection('players').findOne(toIdFilter(params.id))
  return NextResponse.json(serializePlayer(player as Record<string, unknown> & { _id: unknown }))
}

export async function DELETE(request: Request, { params }: Params) {
  const { error } = await requireAdmin(request)
  if (error) return error

  const db = await getDb()
  const result = await db.collection('players').deleteOne(toIdFilter(params.id))
  if (!result.deletedCount) return notFound('Player not found with id: ' + params.id)
  return new NextResponse(null, { status: 204 })
}
