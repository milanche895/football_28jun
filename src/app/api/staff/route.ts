import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { getDb } from '@/lib/mongodb'
import { badRequest, requireAdmin, requireClubMember } from '@/lib/auth'
import { isStaffRole, STAFF_ROLE_VALUES } from '@/lib/roles'
import { serializeStaff } from '@/lib/serialize'
import type { StaffRole } from '@/types'

export const runtime = 'nodejs'

function clean(value: unknown) {
  return String(value ?? '').trim()
}

export async function GET(request: Request) {
  const { error } = await requireClubMember(request)
  if (error) return error

  const db = await getDb()
  const people = await db
    .collection('users')
    .find({ role: { $in: [...STAFF_ROLE_VALUES, 'COACH'] } })
    .toArray()

  const serialized = people
    .map((person) => serializeStaff(person as Record<string, unknown> & { _id: unknown }))
    .sort((a, b) => a.fullName.localeCompare(b.fullName, 'sr'))

  return NextResponse.json(serialized)
}

export async function POST(request: Request) {
  const { error } = await requireAdmin(request)
  if (error) return error

  const body = await request.json()
  const email = clean(body.email)
  const password = String(body.password || '')
  const fullName = clean(body.fullName)
  const phone = clean(body.phone)
  const title = clean(body.title)
  const role = clean(body.role)

  if (!email || !fullName || !role) {
    return badRequest('Име, имејл и улога су обавезни')
  }
  if (!email.includes('@')) {
    return badRequest('Имејл није исправан')
  }
  if (!isStaffRole(role)) {
    return badRequest('Улога није исправна')
  }
  if (password.length < 6) {
    return badRequest('Лозинка мора имати најмање 6 карактера')
  }

  const db = await getDb()
  const existing = await db.collection('users').findOne({ email })
  if (existing) {
    return badRequest('Овај имејл је већ регистрован')
  }

  const now = new Date()
  const doc = {
    email,
    password: await bcrypt.hash(password, 10),
    fullName,
    phone: phone || null,
    title: title || null,
    role: role as StaffRole,
    active: body.active !== false,
    createdAt: now,
    updatedAt: now,
  }
  const result = await db.collection('users').insertOne(doc)
  return NextResponse.json(serializeStaff({ ...doc, _id: result.insertedId }), { status: 201 })
}
