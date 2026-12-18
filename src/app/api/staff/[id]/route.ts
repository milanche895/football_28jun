import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { getDb } from '@/lib/mongodb'
import { badRequest, notFound, requireAdmin } from '@/lib/auth'
import { isStaffRole } from '@/lib/roles'
import { serializeStaff, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

type Params = { params: Promise<{ id: string }> }

function clean(value: unknown) {
  return String(value ?? '').trim()
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params
  const { error } = await requireAdmin(request)
  if (error) return error

  const db = await getDb()
  const existing = await db.collection('users').findOne(toIdFilter(id))
  if (!existing || !isStaffRole(String(existing.role || ''))) {
    return notFound('Члан особља није пронађен')
  }

  const body = await request.json()
  const update: Record<string, unknown> = { updatedAt: new Date() }

  if (body.fullName !== undefined) {
    const fullName = clean(body.fullName)
    if (!fullName) return badRequest('Име и презиме су обавезни')
    update.fullName = fullName
  }

  if (body.email !== undefined) {
    const email = clean(body.email)
    if (!email.includes('@')) return badRequest('Имејл није исправан')
    const duplicate = await db.collection('users').findOne({ email })
    if (duplicate && String(duplicate._id) !== String(existing._id)) {
      return badRequest('Овај имејл је већ регистрован')
    }
    update.email = email
  }

  if (body.phone !== undefined) update.phone = clean(body.phone) || null
  if (body.title !== undefined) update.title = clean(body.title) || null

  if (body.role !== undefined) {
    const role = clean(body.role)
    if (!isStaffRole(role)) return badRequest('Улога није исправна')
    update.role = role
  }

  if (body.active !== undefined) update.active = Boolean(body.active)

  if (body.password) {
    const password = String(body.password)
    if (password.length < 6) return badRequest('Лозинка мора имати најмање 6 карактера')
    update.password = await bcrypt.hash(password, 10)
  }

  await db.collection('users').updateOne(toIdFilter(id), { $set: update })
  const person = await db.collection('users').findOne(toIdFilter(id))
  if (!person) return notFound('Члан особља није пронађен')
  return NextResponse.json(serializeStaff(person as Record<string, unknown> & { _id: unknown }))
}

export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params
  const { error } = await requireAdmin(request)
  if (error) return error

  const db = await getDb()
  const existing = await db.collection('users').findOne(toIdFilter(id))
  if (!existing || !isStaffRole(String(existing.role || ''))) {
    return notFound('Члан особља није пронађен')
  }

  await db.collection('users').deleteOne(toIdFilter(id))
  return new NextResponse(null, { status: 204 })
}
