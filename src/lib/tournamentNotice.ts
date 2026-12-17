import { getDb } from './mongodb'
import { formatDate, squadRoleLabel } from './format'
import { playerNameMap } from './coach'
import { pushToPlayerParent } from './push'

type SquadEntry = { playerId: string; role: string }

export async function notifyParentsAboutTournament(input: {
  squad: SquadEntry[]
  name: string
  date: string
  location?: string | null
  note?: string | null
  authorId: string
  authorName: string
}) {
  if (!input.squad.length) return

  const db = await getDb()
  const names = await playerNameMap()
  const now = new Date()
  const docs = input.squad.map((entry) => {
    const playerName = names[entry.playerId] || 'Дете'
    const lines = [
      `${playerName} је у саставу за турнир „${input.name}“.`,
      `Датум: ${formatDate(input.date)}.`,
      input.location ? `Место: ${input.location}.` : '',
      `Улога: ${squadRoleLabel(entry.role)}.`,
      input.note || '',
    ].filter(Boolean)

    return {
      title: `Турнир: ${input.name}`,
      message: lines.join('\n'),
      playerId: entry.playerId,
      authorId: input.authorId,
      authorName: input.authorName,
      createdAt: now,
    }
  })

  await db.collection('coach_notices').insertMany(docs)
  await Promise.all(
    docs.map((doc) =>
      pushToPlayerParent(doc.playerId, { title: doc.title, body: doc.message, url: '/roditelj?tab=obavestenja' })
    )
  )
}
