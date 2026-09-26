import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { getDb } from '@/lib/mongodb'
import { signToken, badRequest } from '@/lib/auth'

export const runtime = 'nodejs'

export async function POST(request: Request) {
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
  if (existing) {
    return badRequest('Овај имејл је већ регистрован')
  }

  const now = new Date()
  const result = await db.collection('users').insertOne({
    email,
    password: await bcrypt.hash(password, 10),
    fullName,
    phone: phone || null,
    role: 'PARENT',
    createdAt: now,
  })

  const user = {
    id: result.insertedId.toString(),
    email,
    fullName,
    phone: phone || undefined,
    role: 'PARENT',
  }

  return NextResponse.json({
    token: signToken(email, user.role),
    ...user,
  })
}
