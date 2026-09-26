import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { getDb } from '@/lib/mongodb'
import { badRequest, requireAdmin } from '@/lib/auth'
import { serializeUser } from '@/lib/serialize'

export const runtime = 'nodejs'

export async function GET(request: Request) {
  const { error } = await requireAdmin(request)
  if (error) return error

  const db = await getDb()
  const coaches = await db
    .collection('users')
    .find({ role: { $in: ['COACH', 'TRENER', 'POMOCNI_TRENER', 'FIZIOTERAPEUT'] } })
    .sort({ fullName: 1 })
    .toArray()
  return NextResponse.json(
    coaches.map((coach) => serializeUser(coach as Record<string, unknown> & { _id: unknown }))
  )
}

export async function POST(request: Request) {
  const { error } = await requireAdmin(request)
  if (error) return error

  const body = await request.json()
  const email = String(body.email || '').trim()
  const password = String(body.password || '')
  const fullName = String(body.fullName || '').trim()
  const phone = String(body.phone || '').trim()

  if (!email || !password || !fullName) {
    return badRequest('Имејл, лозинка и име и презиме су обавезни')
  }
  if (password.length < 6) {
    return badRequest('Лозинка мора имати најмање 6 карактера')
  }

  const db = await getDb()
  const existing = await db.collection('users').findOne({ email })
  if (existing) return badRequest('Овај имејл је већ регистрован')

  const now = new Date()
  const result = await db.collection('users').insertOne({
    email,
    password: await bcrypt.hash(password, 10),
    fullName,
    phone: phone || null,
    role: 'TRENER',
    active: true,
    createdAt: now,
  })

  return NextResponse.json(
    serializeUser({
      _id: result.insertedId,
      email,
      fullName,
      phone: phone || undefined,
      role: 'TRENER',
    }),
    { status: 201 }
  )
}
