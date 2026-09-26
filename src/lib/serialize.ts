import { ObjectId, type Document, type Filter } from 'mongodb'

export function toIdFilter(id: string): Filter<Document> {
  try {
    return { _id: new ObjectId(id) }
  } catch {
    return { _id: id } as unknown as Filter<Document>
  }
}

export function toIso(value: unknown): string {
  if (!value) return new Date().toISOString()
  if (value instanceof Date) return value.toISOString()
  return String(value)
}

export function toDateOnly(value: unknown): string {
  if (!value) return ''
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  const text = String(value)
  return text.slice(0, 10)
}

export function toNumber(value: unknown): number {
  if (value == null) return 0
  if (typeof value === 'number') return value
  return parseFloat(String(value))
}

export function serializePlayer(doc: Record<string, unknown> & { _id: unknown }) {
  return {
    id: String(doc._id),
    firstName: String(doc.firstName ?? ''),
    lastName: String(doc.lastName ?? ''),
    dateOfBirth: toDateOnly(doc.dateOfBirth),
    position: doc.position ? String(doc.position) : undefined,
    parentName: doc.parentName ? String(doc.parentName) : undefined,
    phone: doc.phone ? String(doc.phone) : undefined,
    email: doc.email ? String(doc.email) : undefined,
    joinDate: toDateOnly(doc.joinDate),
    isActive: doc.isActive !== false,
    notes: doc.notes ? String(doc.notes) : undefined,
    createdAt: toIso(doc.createdAt),
    updatedAt: toIso(doc.updatedAt),
  }
}

export function serializeNews(doc: Record<string, unknown> & { _id: unknown }) {
  return {
    id: String(doc._id),
    title: String(doc.title ?? ''),
    content: String(doc.content ?? ''),
    createdAt: toIso(doc.createdAt),
    updatedAt: toIso(doc.updatedAt),
    authorId: doc.authorId ? String(doc.authorId) : undefined,
    coverImageUrl: doc.coverImageUrl ? String(doc.coverImageUrl) : undefined,
    category: String(doc.category ?? 'OSTALO'),
  }
}

export function serializeFee(
  doc: Record<string, unknown> & { _id: unknown },
  playerName?: string
) {
  return {
    id: String(doc._id),
    playerId: String(doc.playerId ?? ''),
    playerName,
    month: String(doc.month ?? ''),
    amount: toNumber(doc.amount),
    isPaid: Boolean(doc.isPaid),
    paidAt: doc.paidAt ? toIso(doc.paidAt) : undefined,
    note: doc.note ? String(doc.note) : undefined,
    createdAt: toIso(doc.createdAt),
    updatedAt: toIso(doc.updatedAt),
  }
}

export function serializeUser(doc: Record<string, unknown> & { _id: unknown }) {
  return {
    id: String(doc._id),
    email: String(doc.email ?? ''),
    fullName: String(doc.fullName ?? ''),
    role: String(doc.role ?? 'ADMIN'),
  }
}
