import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { forbidden, isCoachOrAdmin, notFound, requireUser } from '@/lib/auth'
import { toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

type Params = { params: { id: string } }

export async function DELETE(request: Request, { params }: Params) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role)) return forbidden()

  const db = await getDb()
  const result = await db.collection('progress_entries').deleteOne(toIdFilter(params.id))
  if (!result.deletedCount) return notFound('Запис о напретку није пронађен')
  return new NextResponse(null, { status: 204 })
}
