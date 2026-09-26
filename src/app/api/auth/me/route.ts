import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'

export const runtime = 'nodejs'

export async function GET(request: Request) {
  const { user, error } = await requireUser(request)
  if (error) return error
  return NextResponse.json(user)
}
