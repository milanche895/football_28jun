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

  if (!email || !password || !fullName) {
    return badRequest('Email, password and full name are required')
  }
  if (password.length < 6) {
    return badRequest('Password must be at least 6 characters')
  }

  const db = await getDb()
  const existing = await db.collection('users').findOne({ email })
  if (existing) {
    return badRequest('Email already exists')
  }

  const now = new Date()
  const result = await db.collection('users').insertOne({
    email,
    password: await bcrypt.hash(password, 10),
    fullName,
    role: 'ADMIN',
    createdAt: now,
  })

  const user = {
    id: result.insertedId.toString(),
    email,
    fullName,
    role: 'ADMIN',
  }

  return NextResponse.json({
    token: signToken(email, user.role),
    ...user,
  })
}
