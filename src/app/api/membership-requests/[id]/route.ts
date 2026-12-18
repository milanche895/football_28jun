import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { badRequest, forbidden, notFound, requireUser } from '@/lib/auth'
import { serializeMembershipRequest, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

type Params = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (user.role !== 'ADMIN') return forbidden('Само администратор може да обради захтев')

  const db = await getDb()
  const existing = await db.collection('membership_requests').findOne(toIdFilter(id))
  if (!existing) return notFound('Захтев није пронађен')
  if (existing.status !== 'PENDING') return badRequest('Захтев је већ обрађен')

  const body = await request.json()
  const status = body.status === 'APPROVED' || body.status === 'REJECTED' ? body.status : ''
  if (!status) return badRequest('Статус мора бити одобрен или одбијен')

  const reviewNote = String(body.reviewNote || '').trim()
  const now = new Date()
  let playerId = existing.playerId || null

  if (status === 'APPROVED') {
    const playerDoc = {
      firstName: existing.firstName,
      lastName: existing.lastName,
      dateOfBirth: existing.dateOfBirth,
      position: existing.position || null,
      parentName: existing.parentName || null,
      phone: existing.phone || existing.parentPhone || null,
      email: existing.parentEmail || null,
      parentId: existing.parentId,
      joinDate: now.toISOString().slice(0, 10),
      isActive: true,
      notes: existing.notes || null,
      createdAt: now,
      updatedAt: now,
    }
    const created = await db.collection('players').insertOne(playerDoc)
    playerId = created.insertedId.toString()
  }

  await db.collection('membership_requests').updateOne(toIdFilter(id), {
    $set: {
      status,
      playerId,
      reviewNote: reviewNote || null,
      updatedAt: now,
    },
  })

  const updated = await db.collection('membership_requests').findOne(toIdFilter(id))
  return NextResponse.json(
    serializeMembershipRequest(updated as Record<string, unknown> & { _id: unknown })
  )
}

export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (user.role !== 'PARENT') return forbidden('Само родитељ може да откаже свој захтев')

  const db = await getDb()
  const existing = await db.collection('membership_requests').findOne(toIdFilter(id))
  if (!existing) return notFound('Захтев није пронађен')
  if (String(existing.parentId) !== user.id) return forbidden('Ово није ваш захтев')
  if (existing.status !== 'PENDING') return badRequest('Обрађен захтев не може да се откаже')

  await db.collection('membership_requests').deleteOne(toIdFilter(id))
  return new NextResponse(null, { status: 204 })
}
