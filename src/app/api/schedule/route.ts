import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { forbidden, isCoachOrAdmin, requireUser } from '@/lib/auth'
import { pushToAllParents } from '@/lib/push'
import { DEFAULT_SCHEDULE, normalizeSchedule, type ScheduleDay, type TrainingSchedule } from '@/lib/schedule'

export const runtime = 'nodejs'

const COLLECTION = 'training_schedule'
const DOC_KEY = 'weekly'

function toSchedule(doc: Record<string, unknown> | null): TrainingSchedule {
  if (!doc) return { days: DEFAULT_SCHEDULE, updatedAt: null }
  const parsed = normalizeSchedule({ days: doc.days })
  if ('error' in parsed) return { days: DEFAULT_SCHEDULE, updatedAt: null }
  const updatedAt = doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : null
  return { days: parsed.days, updatedAt }
}

export async function GET() {
  const db = await getDb()
  const doc = await db.collection(COLLECTION).findOne({ key: DOC_KEY })
  return NextResponse.json(toSchedule(doc as Record<string, unknown> | null))
}

export async function PUT(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (!isCoachOrAdmin(user.role)) {
    return forbidden('Само тренер или администратор може да мења распоред')
  }

  const body = await request.json().catch(() => null)
  const parsed = normalizeSchedule(body)
  if ('error' in parsed) {
    return NextResponse.json({ message: parsed.error, error: 'Bad Request', status: 400 }, { status: 400 })
  }

  const days: ScheduleDay[] = parsed.days
  const updatedAt = new Date()
  const db = await getDb()
  const previous = toSchedule(
    (await db.collection(COLLECTION).findOne({ key: DOC_KEY })) as Record<string, unknown> | null
  )
  await db.collection(COLLECTION).updateOne(
    { key: DOC_KEY },
    {
      $set: {
        key: DOC_KEY,
        days: days.map((day) => ({ key: day.key, slots: day.slots })),
        updatedAt,
        updatedBy: user.id,
      },
    },
    { upsert: true }
  )

  // Чување без измена не шаље обавештење.
  const fingerprint = (list: ScheduleDay[]) => JSON.stringify(list.map((day) => [day.key, day.slots]))
  if (fingerprint(previous.days) !== fingerprint(days)) {
    await pushToAllParents({
      title: 'Измењен распоред тренинга',
      body: 'Погледајте нови недељни распоред.',
      url: '/#treninzi',
    })
  }

  return NextResponse.json({ days, updatedAt: updatedAt.toISOString() } satisfies TrainingSchedule)
}
