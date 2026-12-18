import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { badRequest, notFound, requireCoach } from '@/lib/auth'
import { isAgeGroup, isFoot, isPosition } from '@/lib/coach'
import { serializePlayer, toIdFilter } from '@/lib/serialize'

export const runtime = 'nodejs'

type Params = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params
  const { error } = await requireCoach(request)
  if (error) return error

  const db = await getDb()
  const existing = await db.collection('players').findOne(toIdFilter(id))
  if (!existing) return notFound('Играч није пронађен')

  const body = await request.json()
  const position = String(body.position ?? existing.position ?? '').trim()
  const ageGroup = String(body.ageGroup ?? existing.ageGroup ?? '').trim()
  const preferredFoot = String(body.preferredFoot ?? existing.preferredFoot ?? '').trim()
  const jerseyRaw = body.jerseyNumber

  if (!isPosition(position)) return badRequest('Позиција није исправна')
  if (!isAgeGroup(ageGroup)) return badRequest('Узраст није исправан')
  if (!isFoot(preferredFoot)) return badRequest('Нога није исправна')

  let jerseyNumber: number | null = existing.jerseyNumber != null ? Number(existing.jerseyNumber) : null
  if (jerseyRaw === null || jerseyRaw === '') {
    jerseyNumber = null
  } else if (jerseyRaw !== undefined) {
    const parsed = Number(jerseyRaw)
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 99) {
      return badRequest('Број дреса мора бити од 1 до 99')
    }
    jerseyNumber = parsed
  }

  await db.collection('players').updateOne(toIdFilter(id), {
    $set: {
      position: position || null,
      ageGroup: ageGroup || null,
      preferredFoot: preferredFoot || null,
      jerseyNumber,
      updatedAt: new Date(),
    },
  })

  const player = await db.collection('players').findOne(toIdFilter(id))
  return NextResponse.json(serializePlayer(player as Record<string, unknown> & { _id: unknown }))
}
