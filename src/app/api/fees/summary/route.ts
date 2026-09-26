import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireAdmin, badRequest } from '@/lib/auth'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const { error } = await requireAdmin(request)
  if (error) return error

  const month = request.nextUrl.searchParams.get('month')
  if (!month) return badRequest('month is required')

  const db = await getDb()
  const fees = await db.collection('membership_fees').find({ month }).toArray()
  const totalPlayers = await db.collection('players').countDocuments()
  const paidCount = fees.filter((fee) => fee.isPaid).length
  const unpaidCount = fees.filter((fee) => !fee.isPaid).length

  return NextResponse.json({
    month,
    totalPlayers,
    paidCount,
    unpaidCount,
  })
}
