import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireNonParent, badRequest, notFound } from '@/lib/auth'
import { serializeSupporter, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

type Params = { params: Promise<{ id: string }> }

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params
  const { error } = await requireNonParent(request)
  if (error) return error

  const db = await getDb()
  const existing = await db.collection('supporters').findOne(toIdFilter(id))
  if (!existing) return notFound('Supporter not found with id: ' + id)

  const body = await request.json()
  const name = String(body.name || '').trim()
  const type = body.type === 'PRIJATELJ' ? 'PRIJATELJ' : body.type === 'DONATOR' ? 'DONATOR' : ''
  if (!name || !type) {
    return badRequest('name and type (DONATOR or PRIJATELJ) are required')
  }

  const update = {
    name,
    type,
    description: body.description ? String(body.description).trim() : null,
    website: body.website ? String(body.website).trim() : null,
    logoUrl: body.logoUrl ? String(body.logoUrl).trim() : null,
    updatedAt: new Date(),
  }

  await db.collection('supporters').updateOne(toIdFilter(id), { $set: update })
  const supporter = await db.collection('supporters').findOne(toIdFilter(id))
  return NextResponse.json(serializeSupporter(supporter as Record<string, unknown> & { _id: unknown }))
}

export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params
  const { error } = await requireNonParent(request)
  if (error) return error

  const db = await getDb()
  const result = await db.collection('supporters').deleteOne(toIdFilter(id))
  if (!result.deletedCount) return notFound('Supporter not found with id: ' + id)
  return new NextResponse(null, { status: 204 })
}
