import jwt, { type SignOptions } from 'jsonwebtoken'
import { NextResponse } from 'next/server'
import { canManageTraining, isStaffRole } from './roles'
import { getDb } from './mongodb'
import { serializeUser } from './serialize'

const secret = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production-min-256-bits'
const expiresIn = process.env.JWT_EXPIRES_IN || '24h'

export type AuthUser = {
  id: string
  email: string
  fullName: string
  role: string
  phone?: string
}

export function signToken(email: string, role: string) {
  return jwt.sign({ role }, secret, {
    subject: email,
    expiresIn: expiresIn as SignOptions['expiresIn'],
  })
}

export async function getAuthUser(request: Request): Promise<AuthUser | null> {
  const header = request.headers.get('authorization')
  if (!header?.startsWith('Bearer ')) return null
  const token = header.slice(7)
  try {
    const payload = jwt.verify(token, secret) as { sub: string; role?: string }
    const db = await getDb()
    const user = await db.collection('users').findOne({ email: payload.sub })
    if (!user || user.active === false) return null
    return serializeUser(user as Record<string, unknown> & { _id: unknown })
  } catch {
    return null
  }
}

export function unauthorized(message = 'Unauthorized') {
  return NextResponse.json({ message, error: 'Unauthorized', status: 401 }, { status: 401 })
}

export function badRequest(message: string) {
  return NextResponse.json({ message, error: 'Bad Request', status: 400 }, { status: 400 })
}

export function notFound(message: string) {
  return NextResponse.json({ message, error: 'Not Found', status: 404 }, { status: 404 })
}

export function forbidden(message = 'Немате дозволу за ову радњу') {
  return NextResponse.json({ message, error: 'Forbidden', status: 403 }, { status: 403 })
}

export async function requireUser(request: Request) {
  const user = await getAuthUser(request)
  if (!user) return { user: null, error: unauthorized() }
  return { user, error: null }
}

export async function requireAdmin(request: Request) {
  const result = await requireUser(request)
  if (result.error || !result.user) return { user: null, error: result.error }
  if (result.user.role !== 'ADMIN') {
    return { user: null, error: forbidden('Само администратор може да изврши ову радњу') }
  }
  return { user: result.user, error: null }
}

// Sve uloge osim roditelja: registracija je otvorena i svaki novi nalog je PARENT.
export async function requireNonParent(request: Request) {
  const result = await requireUser(request)
  if (result.error || !result.user) return { user: null, error: result.error }
  if (result.user.role === 'PARENT') {
    return { user: null, error: forbidden() }
  }
  return { user: result.user, error: null }
}

export async function requireCoach(request: Request) {
  const result = await requireUser(request)
  if (result.error || !result.user) return { user: null, error: result.error }
  if (!canManageTraining(result.user.role)) {
    return { user: null, error: forbidden('Само тренер може да изврши ову радњу') }
  }
  return { user: result.user, error: null }
}

export async function requireClubMember(request: Request) {
  const result = await requireUser(request)
  if (result.error || !result.user) return { user: null, error: result.error }
  if (result.user.role !== 'ADMIN' && !isStaffRole(result.user.role)) {
    return { user: null, error: forbidden('Само особље школе може да види структуру') }
  }
  return { user: result.user, error: null }
}

export function isCoachOrAdmin(role?: string | null) {
  return canManageTraining(role)
}
