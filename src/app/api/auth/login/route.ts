import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { getDb } from '@/lib/mongodb'
import { signToken, unauthorized } from '@/lib/auth'
import { serializeUser } from '@/lib/serialize'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const body = await request.json()
  const email = String(body.email || '').trim()
  const password = String(body.password || '')

  const db = await getDb()
  const user = await db.collection('users').findOne({ email })
  if (!user) {
    return unauthorized('Неисправна е-пошта или лозинка')
  }

  const matches = await bcrypt.compare(password, String(user.password || ''))
  if (!matches) {
    return unauthorized('Неисправна е-пошта или лозинка')
  }
  if (user.active === false) {
    return unauthorized('Овај налог је деактивиран. Обратите се администратору школе.')
  }

  const serialized = serializeUser(user as Record<string, unknown> & { _id: unknown })
  return NextResponse.json({
    token: signToken(serialized.email, serialized.role),
    ...serialized,
  })
}
