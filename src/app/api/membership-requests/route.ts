import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { badRequest, forbidden, requireUser } from '@/lib/auth'
import { serializeMembershipRequest } from '@/lib/serialize'

export const runtime = 'nodejs'

const datePattern = /^\d{4}-\d{2}-\d{2}$/

export async function GET(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (user.role !== 'ADMIN' && user.role !== 'PARENT') {
    return forbidden()
  }

  const db = await getDb()
  const filter = user.role === 'PARENT' ? { parentId: user.id } : {}
  const requests = await db.collection('membership_requests').find(filter).sort({ createdAt: -1 }).toArray()
  return NextResponse.json(
    requests.map((item) => serializeMembershipRequest(item as Record<string, unknown> & { _id: unknown }))
  )
}

export async function POST(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (user.role !== 'PARENT') {
    return forbidden('Само родитељ може да пошаље захтев за чланство')
  }

  const body = await request.json()
  const firstName = String(body.firstName || '').trim()
  const lastName = String(body.lastName || '').trim()
  const dateOfBirth = String(body.dateOfBirth || '').trim()
  const position = String(body.position || '').trim()
  const phone = String(body.phone || '').trim()
  const notes = String(body.notes || '').trim()

  if (!firstName || !lastName || !dateOfBirth) {
    return badRequest('Име, презиме и датум рођења детета су обавезни')
  }
  if (!datePattern.test(dateOfBirth)) {
    return badRequest('Датум рођења није исправан')
  }

  const now = new Date()
  const doc = {
    parentId: user.id,
    parentName: user.fullName,
    parentEmail: user.email,
    parentPhone: user.phone || null,
    firstName,
    lastName,
    dateOfBirth,
    position: position || null,
    phone: phone || user.phone || null,
    notes: notes || null,
    status: 'PENDING',
    playerId: null,
    reviewNote: null,
    createdAt: now,
    updatedAt: now,
  }

  const db = await getDb()
  const result = await db.collection('membership_requests').insertOne(doc)
  return NextResponse.json(
    serializeMembershipRequest({ ...doc, _id: result.insertedId }),
    { status: 201 }
  )
}
