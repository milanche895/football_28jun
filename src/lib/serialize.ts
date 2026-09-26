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
    ageGroup: doc.ageGroup ? String(doc.ageGroup) : undefined,
    preferredFoot: doc.preferredFoot ? String(doc.preferredFoot) : undefined,
    jerseyNumber:
      doc.jerseyNumber != null && doc.jerseyNumber !== '' ? toNumber(doc.jerseyNumber) : undefined,
    parentName: doc.parentName ? String(doc.parentName) : undefined,
    phone: doc.phone ? String(doc.phone) : undefined,
    email: doc.email ? String(doc.email) : undefined,
    joinDate: toDateOnly(doc.joinDate),
    isActive: doc.isActive !== false,
    notes: doc.notes ? String(doc.notes) : undefined,
    parentId: doc.parentId ? String(doc.parentId) : undefined,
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

export function serializeSupporter(doc: Record<string, unknown> & { _id: unknown }) {
  const type = doc.type === 'PRIJATELJ' ? 'PRIJATELJ' : 'DONATOR'
  return {
    id: String(doc._id),
    name: String(doc.name ?? ''),
    type,
    description: doc.description ? String(doc.description) : undefined,
    website: doc.website ? String(doc.website) : undefined,
    logoUrl: doc.logoUrl ? String(doc.logoUrl) : undefined,
    createdAt: toIso(doc.createdAt),
    updatedAt: toIso(doc.updatedAt),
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
    phone: doc.phone ? String(doc.phone) : undefined,
    title: doc.title ? String(doc.title) : undefined,
    active: doc.active !== false,
  }
}

export function serializeStaff(doc: Record<string, unknown> & { _id: unknown }) {
  return {
    id: String(doc._id),
    email: String(doc.email ?? ''),
    fullName: String(doc.fullName ?? ''),
    role: String(doc.role ?? ''),
    phone: doc.phone ? String(doc.phone) : undefined,
    title: doc.title ? String(doc.title) : undefined,
    active: doc.active !== false,
    createdAt: toIso(doc.createdAt),
  }
}

export function serializeMembershipRequest(doc: Record<string, unknown> & { _id: unknown }) {
  const status = doc.status === 'APPROVED' || doc.status === 'REJECTED' ? doc.status : 'PENDING'
  return {
    id: String(doc._id),
    parentId: String(doc.parentId ?? ''),
    parentName: String(doc.parentName ?? ''),
    parentEmail: String(doc.parentEmail ?? ''),
    parentPhone: doc.parentPhone ? String(doc.parentPhone) : undefined,
    firstName: String(doc.firstName ?? ''),
    lastName: String(doc.lastName ?? ''),
    dateOfBirth: toDateOnly(doc.dateOfBirth),
    position: doc.position ? String(doc.position) : undefined,
    phone: doc.phone ? String(doc.phone) : undefined,
    notes: doc.notes ? String(doc.notes) : undefined,
    status,
    playerId: doc.playerId ? String(doc.playerId) : undefined,
    reviewNote: doc.reviewNote ? String(doc.reviewNote) : undefined,
    createdAt: toIso(doc.createdAt),
    updatedAt: toIso(doc.updatedAt),
  }
}

export function serializeProgress(
  doc: Record<string, unknown> & { _id: unknown },
  playerName?: string
) {
  return {
    id: String(doc._id),
    playerId: String(doc.playerId ?? ''),
    playerName,
    date: toDateOnly(doc.date),
    area: String(doc.area ?? ''),
    rating: toNumber(doc.rating),
    comment: doc.comment ? String(doc.comment) : undefined,
    coachName: doc.coachName ? String(doc.coachName) : undefined,
    createdAt: toIso(doc.createdAt),
  }
}

export function serializeNotice(
  doc: Record<string, unknown> & { _id: unknown },
  playerName?: string,
  parentName?: string
) {
  return {
    id: String(doc._id),
    title: String(doc.title ?? ''),
    message: String(doc.message ?? ''),
    playerId: doc.playerId ? String(doc.playerId) : undefined,
    playerName,
    parentUserId: doc.parentUserId ? String(doc.parentUserId) : undefined,
    parentName,
    authorName: doc.authorName ? String(doc.authorName) : undefined,
    createdAt: toIso(doc.createdAt),
  }
}

export function serializeTraining(
  doc: Record<string, unknown> & { _id: unknown },
  names: Record<string, string>
) {
  const attendance = Array.isArray(doc.attendance) ? doc.attendance : []
  return {
    id: String(doc._id),
    date: toDateOnly(doc.date),
    title: String(doc.title ?? ''),
    ageGroup: doc.ageGroup ? String(doc.ageGroup) : undefined,
    notes: doc.notes ? String(doc.notes) : undefined,
    coachName: doc.coachName ? String(doc.coachName) : undefined,
    attendance: attendance.map((item) => {
      const row = item as Record<string, unknown>
      const playerId = String(row.playerId ?? '')
      return {
        playerId,
        playerName: names[playerId],
        status: String(row.status ?? ''),
        note: row.note ? String(row.note) : undefined,
      }
    }),
    createdAt: toIso(doc.createdAt),
  }
}

export function serializeDevelopment(
  doc: Record<string, unknown> & { _id: unknown },
  playerName?: string
) {
  const skills: Record<string, number> = {}
  if (doc.skills && typeof doc.skills === 'object') {
    for (const [key, value] of Object.entries(doc.skills as Record<string, unknown>)) {
      skills[key] = toNumber(value)
    }
  }
  return {
    id: String(doc._id),
    playerId: String(doc.playerId ?? ''),
    playerName,
    date: toDateOnly(doc.date),
    skills,
    comment: doc.comment ? String(doc.comment) : undefined,
    goal: doc.goal ? String(doc.goal) : undefined,
    coachName: doc.coachName ? String(doc.coachName) : undefined,
    createdAt: toIso(doc.createdAt),
  }
}

export function serializeTournament(
  doc: Record<string, unknown> & { _id: unknown },
  names: Record<string, string>
) {
  const squad = Array.isArray(doc.squad) ? doc.squad : []
  return {
    id: String(doc._id),
    name: String(doc.name ?? ''),
    date: toDateOnly(doc.date),
    location: doc.location ? String(doc.location) : undefined,
    ageGroup: doc.ageGroup ? String(doc.ageGroup) : undefined,
    note: doc.note ? String(doc.note) : undefined,
    result: doc.result ? String(doc.result) : undefined,
    coachName: doc.coachName ? String(doc.coachName) : undefined,
    squad: squad.map((item) => {
      const row = item as Record<string, unknown>
      const playerId = String(row.playerId ?? '')
      return {
        playerId,
        playerName: names[playerId],
        role: String(row.role ?? ''),
      }
    }),
    createdAt: toIso(doc.createdAt),
  }
}
