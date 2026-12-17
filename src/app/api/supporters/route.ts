import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireNonParent, badRequest } from '@/lib/auth'
import { serializeSupporter } from '@/lib/serialize'

export const runtime = 'nodejs'

const TYPES = ['DONATOR', 'PRIJATELJ'] as const

export async function GET() {
  const db = await getDb()
  const supporters = await db.collection('supporters').find().sort({ createdAt: 1 }).toArray()
  return NextResponse.json(
    supporters.map((item) => serializeSupporter(item as Record<string, unknown> & { _id: unknown }))
  )
}

export async function POST(request: Request) {
  const { error } = await requireNonParent(request)
  if (error) return error

  const body = await request.json()
  const name = String(body.name || '').trim()
  const type = body.type === 'PRIJATELJ' ? 'PRIJATELJ' : body.type === 'DONATOR' ? 'DONATOR' : ''
  if (!name || !TYPES.includes(type as (typeof TYPES)[number])) {
    return badRequest('name and type (DONATOR or PRIJATELJ) are required')
  }

  const now = new Date()
  const doc = {
    name,
    type,
    description: body.description ? String(body.description).trim() : null,
    website: body.website ? String(body.website).trim() : null,
    logoUrl: body.logoUrl ? String(body.logoUrl).trim() : null,
    createdAt: now,
    updatedAt: now,
  }

  const db = await getDb()
  const result = await db.collection('supporters').insertOne(doc)
  return NextResponse.json(serializeSupporter({ ...doc, _id: result.insertedId }), { status: 201 })
}
