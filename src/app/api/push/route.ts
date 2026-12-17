import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { badRequest, forbidden, requireUser } from '@/lib/auth'
import { isPushEndpoint, PUSH_COLLECTION, vapidConfig } from '@/lib/push'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Јавни кључ потребан прегледачу за претплату; null ако push није подешен.
export async function GET() {
  return NextResponse.json({ publicKey: vapidConfig()?.publicKey ?? null })
}

export async function POST(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error
  if (user.role !== 'PARENT') return forbidden('Обавештења на телефону су за родитеље')

  const body = await request.json().catch(() => null)
  const endpoint = String(body?.endpoint || '')
  const p256dh = String(body?.keys?.p256dh || '')
  const auth = String(body?.keys?.auth || '')
  if (!isPushEndpoint(endpoint) || !p256dh || !auth) return badRequest('Претплата није исправна')

  const db = await getDb()
  // Један уређај припада последњем пријављеном родитељу.
  await db.collection(PUSH_COLLECTION).updateOne(
    { endpoint },
    { $set: { endpoint, keys: { p256dh, auth }, userId: user.id, updatedAt: new Date() } },
    { upsert: true }
  )
  return new NextResponse(null, { status: 204 })
}

export async function DELETE(request: Request) {
  const { user, error } = await requireUser(request)
  if (error || !user) return error

  const body = await request.json().catch(() => null)
  const db = await getDb()
  await db.collection(PUSH_COLLECTION).deleteOne({ endpoint: String(body?.endpoint || ''), userId: user.id })
  return new NextResponse(null, { status: 204 })
}
